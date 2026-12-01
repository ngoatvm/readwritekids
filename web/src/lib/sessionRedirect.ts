import type { AuthStatus } from '../stores/authStore';

export const SIGNED_OUT_ROUTES = ['/welcome', '/login', '/register'];
export const SETUP_ROUTES = ['/consent', '/child-setup', '/placement'];
/** Reachable by anyone, signed in or not (the reset link comes from an email). */
export const PUBLIC_ROUTES = ['/forgot-password', '/reset-password', '/verify-email'];

export const SPLASH = '/splash';

interface Input {
  authStatus: AuthStatus;
  onboarded: boolean;
  hasConsent: boolean;
  location: string;
  hasChildDraft: boolean;
  /** A grown-up is adding another child to an account that is already set up. */
  addingChild?: boolean;
}

/**
 * Decides where the app should be for the current session. Returns null to stay put, or SPLASH
 * while the session is still loading.
 *
 * - Set up on this device (consent and child): the child can always learn, signed in or not, so
 *   the sign-in and setup pages are skipped.
 * - Not set up and signed out: only welcome, login and register.
 * - Not set up and signed in: consent, then child profile, then placement.
 */
export function sessionRedirect({ authStatus, onboarded, hasConsent, location, hasChildDraft, addingChild = false }: Input): string | null {
  if (authStatus === 'unknown') return SPLASH;
  if (PUBLIC_ROUTES.includes(location)) return null;

  if (onboarded) {
    if (addingChild && authStatus === 'authenticated' && ['/child-setup', '/placement'].includes(location)) {
      return location === '/placement' && !hasChildDraft ? '/child-setup' : null;
    }
    return SIGNED_OUT_ROUTES.includes(location) || SETUP_ROUTES.includes(location) ? '/' : null;
  }

  if (authStatus === 'unauthenticated') {
    return SIGNED_OUT_ROUTES.includes(location) ? null : '/welcome';
  }

  if (!SETUP_ROUTES.includes(location)) return hasConsent ? '/child-setup' : '/consent';
  if (location === '/consent' && hasConsent) return '/child-setup';
  if (location === '/placement' && !hasChildDraft) return '/child-setup';
  return null;
}
