import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/apiClient';
import { friendlyError } from '../../lib/apiError';
import { useAuthStore } from '../../stores/authStore';

/** Opened from the emailed link: `/verify-email?token=...`. Works signed in or out. */
export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [state, setState] = useState<'working' | 'done' | 'failed'>(token ? 'working' : 'failed');
  const [error, setError] = useState<string | null>(token ? null : 'This link is missing its code.');
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    api
      .post('/api/auth/verify-email', { token })
      .then(() => {
        if (cancelled) return;
        setState('done');
        void useAuthStore.getState().refreshCaregiver();
      })
      .catch((e) => {
        if (cancelled) return;
        setError(friendlyError(e));
        setState('failed');
      });
    return () => {
      cancelled = true;
    };
  }, [token]);
  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <h1 className="m-0 text-3xl font-bold text-accent-600">Confirm your email</h1>
      {state === 'working' && (
        <p role="status" className="m-0 text-xl">
          Confirming…
        </p>
      )}
      {state === 'done' && (
        <p role="status" className="m-0 rounded-card bg-white p-5 text-xl shadow-card">
          Thank you. Your email is confirmed.
        </p>
      )}
      {state === 'failed' && (
        <p role="alert" className="m-0 text-xl text-danger-600">
          {error} Sign in and use "Send the link again" in the grown-ups area to get a new one.
        </p>
      )}
      <Link to="/" className="self-center text-primary-600 underline">
        Continue
      </Link>
    </main>
  );
}
