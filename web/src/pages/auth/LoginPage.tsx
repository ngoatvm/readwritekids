import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { FormError } from '../../components/common/FormError';
import { PasswordField } from '../../components/common/PasswordField';
import { friendlyError } from '../../lib/apiError';
import { useAuthStore } from '../../stores/authStore';

/** `reauth` is a signed-out caregiver signing in again from the grown-ups area. */
export default function LoginPage({ reauth = false }: { reauth?: boolean }) {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = email.includes('@') && password.length > 0;

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      // From the welcome page the session guard moves on by itself.
      if (reauth) navigate('/grown-ups', { replace: true });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <Link to={reauth ? '/grown-ups' : '/welcome'} className="self-start text-primary-600 underline">
        Back
      </Link>
      <h1 className="m-0 text-3xl font-bold text-accent-600">Welcome back</h1>
      <p className="m-0 text-xl">Sign in as the parent or caregiver.</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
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
        <PasswordField id="password" label="Password" value={password} onChange={setPassword} />
        <FormError message={error} />
        <Button type="submit" className="self-center" disabled={!valid || busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <Link to="/forgot-password" className="self-center text-primary-600 underline">
        Forgot your password?
      </Link>
      {!reauth && (
        <Link to="/register" className="self-center text-primary-600 underline">
          New here? Create an account
        </Link>
      )}
    </main>
  );
}
