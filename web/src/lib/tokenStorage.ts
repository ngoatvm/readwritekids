/**
 * Session tokens. Kept in localStorage so every open tab sees the same session, which is what
 * lets tabs share one refresh (see apiClient). As with any token in web storage, a cross-site
 * scripting bug could read them: the app has no third-party scripts and no user-generated HTML,
 * and the access token lives for only 15 minutes. Moving the refresh token to an HttpOnly cookie
 * is the stronger option once the API and web app share a site.
 */
const KEY = 'auth-tokens';

export interface Tokens {
  access: string;
  refresh: string;
}

export function readTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as Partial<Tokens>;
    return t.access && t.refresh ? { access: t.access, refresh: t.refresh } : null;
  } catch {
    return null;
  }
}

export function writeTokens(t: Tokens): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    // Storage full or blocked: the session just will not survive a reload.
  }
}

export function clearTokens(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

export function hasSession(): boolean {
  return readTokens() !== null;
}
