import axios from 'axios';

/** A failed API call, with the backend's stable error code when there is one. */
export class ApiError extends Error {
  readonly status?: number;
  readonly code: string;

  constructor(code: string, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }

  /** No network, a timeout, or the server could not be reached. */
  get isOffline() {
    return this.status === undefined;
  }
  get isUnauthorized() {
    return this.status === 401;
  }
  get isNotFound() {
    return this.status === 404;
  }
  get isRateLimited() {
    return this.status === 429;
  }
  /** Worth retrying later. */
  get isRetryable() {
    return this.isOffline || (this.status !== undefined && this.status >= 500) || this.isRateLimited;
  }

  static from(e: unknown): ApiError {
    if (e instanceof ApiError) return e;
    if (axios.isAxiosError(e)) {
      if (!e.response) {
        return new ApiError('OFFLINE', 'Cannot reach the server. Check your connection and try again.');
      }
      const err = (e.response.data as { error?: { code?: string; message?: string } } | undefined)?.error;
      return new ApiError(
        err?.code ?? `HTTP_${e.response.status}`,
        err?.message ?? 'Something went wrong. Please try again.',
        e.response.status,
      );
    }
    return new ApiError('UNKNOWN', 'Something went wrong. Please try again.');
  }
}

/** A sentence safe to show a grown-up. */
export function friendlyError(e: unknown): string {
  const err = ApiError.from(e);
  if (err.code === 'EMAIL_TAKEN') return 'There is already an account with this email. Try signing in.';
  if (err.isRateLimited) return 'Too many tries. Please wait a few minutes and try again.';
  return err.message;
}
