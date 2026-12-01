import axios, { type AxiosRequestConfig } from 'axios';
import { ApiError } from './apiError';
import { clearTokens, readTokens, writeTokens } from './tokenStorage';
import type { ApiEnvelope } from '../types';

const baseURL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

const client = axios.create({ baseURL, timeout: 20_000, headers: { Accept: 'application/json' } });
/** A bare client for the refresh call, so a failure there cannot recurse through the interceptor. */
const bare = axios.create({ baseURL, timeout: 20_000 });

const AUTH_PATHS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
];

let onSessionExpired: (() => void) | undefined;

/** Called when the session can no longer be refreshed. The auth store uses it to sign out. */
export function setSessionExpiredHandler(fn: () => void) {
  onSessionExpired = fn;
}

client.interceptors.request.use((config) => {
  if (!AUTH_PATHS.includes(config.url ?? '')) {
    const t = readTokens();
    if (t) config.headers.set('Authorization', `Bearer ${t.access}`);
  }
  return config;
});

/**
 * Refreshes the session, once at a time.
 *
 * The server treats a refresh token that is used twice as stolen and ends the session, so two
 * calls (or two tabs) must never refresh together. Within a tab, callers share one promise. Across
 * tabs, a Web Lock makes them take turns, and a tab that finds the tokens already replaced simply
 * uses the new ones.
 */
let inflight: Promise<boolean> | null = null;

function refreshSession(failedAccess: string | null): Promise<boolean> {
  inflight ??= withLock(() => doRefresh(failedAccess)).finally(() => {
    inflight = null;
  });
  return inflight;
}

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  return typeof navigator !== 'undefined' && navigator.locks
    ? (navigator.locks.request('rwk-refresh', () => fn()) as Promise<T>)
    : fn();
}

async function doRefresh(failedAccess: string | null): Promise<boolean> {
  const t = readTokens();
  if (!t) return false;
  if (failedAccess && t.access !== failedAccess) return true; // another tab already refreshed
  try {
    const res = await bare.post<ApiEnvelope<{ accessToken: string; refreshToken: string }>>('/api/auth/refresh', {
      refreshToken: t.refresh,
    });
    const d = res.data.data;
    writeTokens({ access: d.accessToken, refresh: d.refreshToken });
    return true;
  } catch (e) {
    // Only an explicit rejection ends the session. Being offline must not sign anyone out.
    if (axios.isAxiosError(e) && e.response?.status === 401) clearTokens();
    return false;
  }
}

client.interceptors.response.use(
  (r) => r,
  async (error) => {
    const config = error.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
    if (axios.isAxiosError(error) && error.response?.status === 401 && config && !config._retried &&
        !AUTH_PATHS.includes(config.url ?? '')) {
      const failedAccess = readTokens()?.access ?? null;
      if (await refreshSession(failedAccess)) {
        config._retried = true;
        return client.request(config);
      }
      onSessionExpired?.();
    }
    throw error;
  },
);

async function call<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const res = await client.request<ApiEnvelope<T>>(config);
    return res.data?.data as T;
  } catch (e) {
    throw ApiError.from(e);
  }
}

export const api = {
  get: <T>(url: string) => call<T>({ method: 'GET', url }),
  post: <T>(url: string, data?: unknown) => call<T>({ method: 'POST', url, data }),
  put: <T>(url: string, data?: unknown) => call<T>({ method: 'PUT', url, data }),
  delete: <T>(url: string) => call<T>({ method: 'DELETE', url }),
};
