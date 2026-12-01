import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { FormError } from '../../components/common/FormError';
import { PasswordField } from '../../components/common/PasswordField';
import { api } from '../../lib/apiClient';
import { friendlyError } from '../../lib/apiError';
import { clearTokens } from '../../lib/tokenStorage';
import { useAuthStore } from '../../stores/authStore';
import { isOnboarded, useLearnerStore } from '../../stores/learnerStore';

/** Opened from the emailed link: `/reset-password?token=...`. */
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const onboarded = useLearnerStore(isOnboarded);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lengthOk = password.length >= 10 && password.length <= 72;
  const valid = lengthOk && password === confirm;

  const submit = async () => {
    if (!token || !valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.post('/api/auth/reset-password', { token, newPassword: password });
      // The server signed this account out everywhere, including here.
      clearTokens();
      useAuthStore.setState({ status: 'unauthenticated', caregiver: null });
      setDone(true);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <h1 className="m-0 text-3xl font-bold text-accent-600">Choose a new password</h1>
      {!token ? (
        <>
          <p className="m-0 text-xl" role="alert">
            This link is missing its code. Open the link from the email again, or ask for a new one.
          </p>
          <Link to="/forgot-password" className="text-primary-600 underline">
            Ask for a new link
          </Link>
        </>
      ) : done ? (
        <>
          <p className="m-0 rounded-card bg-white p-5 text-xl shadow-card" role="status">
            Your password has been changed and you have been signed out everywhere. Sign in with your new password.
          </p>
          <Link to={onboarded ? '/reauth' : '/login'} className="self-center text-primary-600 underline">
            Go to sign in
          </Link>
        </>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <PasswordField id="password" label="New password (at least 10 characters)" value={password} onChange={setPassword} newPassword />
          <PasswordField id="confirm" label="Type it again" value={confirm} onChange={setConfirm} newPassword />
          {confirm.length > 0 && password !== confirm && (
            <p role="alert" className="m-0 text-danger-600">
              The two passwords do not match.
            </p>
          )}
          <FormError message={error} />
          <Button type="submit" className="self-center" disabled={!valid || busy}>
            {busy ? 'Saving…' : 'Change password'}
          </Button>
          {error && (
            <Link to="/forgot-password" className="self-center text-primary-600 underline">
              Ask for a new link
            </Link>
          )}
        </form>
      )}
    </main>
  );
}
