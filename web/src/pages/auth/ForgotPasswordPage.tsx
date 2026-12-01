import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { FormError } from '../../components/common/FormError';
import { api } from '../../lib/apiClient';
import { friendlyError } from '../../lib/apiError';

/** Asks for a password reset link. The answer is the same whether or not the email has an account. */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = email.includes('@');

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.post('/api/auth/forgot-password', { email: email.trim() });
      setSent(true);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <Link to="/login" className="self-start text-primary-600 underline">
        Back to sign in
      </Link>
      <h1 className="m-0 text-3xl font-bold text-accent-600">Forgot your password?</h1>
      {sent ? (
        <p className="m-0 rounded-card bg-white p-5 text-xl shadow-card" role="status">
          If there is an account for {email.trim()}, we have sent a link. Open it to choose a new password. The link
          works once and expires in an hour.
        </p>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <p className="m-0 text-xl">Enter the email you signed up with and we will send a link to choose a new one.</p>
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="font-bold">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[56px] w-full rounded-2xl border-[3px] border-primary-200 bg-white px-4 text-lg focus:border-primary-600 focus:outline-none"
            />
          </div>
          <FormError message={error} />
          <Button type="submit" className="self-center" disabled={!valid || busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </main>
  );
}
