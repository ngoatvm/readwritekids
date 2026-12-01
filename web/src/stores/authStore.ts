import { create } from 'zustand';
import { api } from '../lib/apiClient';
import { setSessionExpiredHandler } from '../lib/apiClient';
import { ApiError } from '../lib/apiError';
import { clearTokens, hasSession, writeTokens } from '../lib/tokenStorage';
import type { Caregiver } from '../types';
import { learnerReady, useLearnerStore } from './learnerStore';

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

interface AuthResponse {
  caregiver: Caregiver;
  accessToken: string;
  refreshToken: string;
}

interface AuthStore {
  status: AuthStatus;
  caregiver: Caregiver | null;
  /** True when a session exists but the server could not be reached to confirm it. */
  offline: boolean;

  bootstrap: () => Promise<void>;
  /** Re-reads the account, for example after the email address was confirmed. */
  refreshCaregiver: () => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}

/**
 * Caregiver session. Children can keep learning from local data without one: a session is
 * needed for setup, syncing and the grown-ups area.
 */
export const useAuthStore = create<AuthStore>((set) => {
  async function finish(data: AuthResponse) {
    writeTokens({ access: data.accessToken, refresh: data.refreshToken });
    // Load consent and children first, so the app lands on the right page.
    await useLearnerStore.getState().onSignedIn(data.caregiver);
    set({ status: 'authenticated', caregiver: data.caregiver, offline: false });
  }

  return {
    status: 'unknown',
    caregiver: null,
    offline: false,

    /** Restores a saved session on launch. Always resolves, so the app never sticks on a spinner. */
    bootstrap: async () => {
      await learnerReady();
      if (!hasSession()) {
        set({ status: 'unauthenticated' });
        return;
      }
      try {
        const caregiver = await api.get<Caregiver>('/api/auth/me');
        await useLearnerStore.getState().onSignedIn(caregiver);
        set({ status: 'authenticated', caregiver, offline: false });
      } catch (e) {
        // Offline or server trouble: keep the session so lessons and sync work later.
        set(ApiError.from(e).isUnauthorized
          ? { status: 'unauthenticated', caregiver: null }
          : { status: 'authenticated', offline: true });
      }
    },

    refreshCaregiver: async () => {
      try {
        set({ caregiver: await api.get<Caregiver>('/api/auth/me') });
      } catch {
        // Offline: the banner just stays as it was.
      }
    },
    register: async (email, password, displayName) => {
      const body: Record<string, string> = { email, password };
      if (displayName?.trim()) body.displayName = displayName.trim();
      await finish(await api.post<AuthResponse>('/api/auth/register', body));
    },

    login: async (email, password) => {
      await finish(await api.post<AuthResponse>('/api/auth/login', { email, password }));
    },

    /** Signs out and removes the child's data from this device. */
    signOut: async () => {
      try {
        const refresh = JSON.parse(localStorage.getItem('auth-tokens') ?? 'null')?.refresh as string | undefined;
        if (refresh) await api.post('/api/auth/logout', { refreshToken: refresh });
      } catch {
        // Offline sign-out still has to work. The token expires on its own.
      }
      clearTokens();
      useLearnerStore.getState().wipeLocal();
      set({ status: 'unauthenticated', caregiver: null, offline: false });
    },

    /** Deletes the account and everything stored for it, on the server and on this device. */
    deleteAccount: async (password) => {
      await api.post('/api/auth/delete-account', { password });
      clearTokens();
      useLearnerStore.getState().wipeLocal();
      set({ status: 'unauthenticated', caregiver: null, offline: false });
    },
  };
});

// Local learner data is kept when a session expires, so unsynced results survive until the same
// caregiver signs in again.
setSessionExpiredHandler(() => {
  if (useAuthStore.getState().status === 'authenticated') {
    useAuthStore.setState({ status: 'unauthenticated' });
  }
});
