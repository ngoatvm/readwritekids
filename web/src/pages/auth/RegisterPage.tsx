import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { FormError } from '../../components/common/FormError';
import { PasswordField } from '../../components/common/PasswordField';
import { friendlyError } from '../../lib/apiError';
import { useAuthStore } from '../../stores/authStore';

export default function RegisterPage() {
  const register = useAuthStore((s) => s.register);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordOk = password.length >= 10 && password.length <= 72;
  const valid = email.includes('@') && passwordOk;

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await register(email.trim(), password, name);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'min-h-[56px] w-full rounded-2xl border-[3px] border-primary-200 bg-white px-4 text-lg focus:border-primary-600 focus:outline-none';

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <Link to="/welcome" className="self-start text-primary-600 underline">
        Back
      </Link>
      <h1 className="m-0 text-3xl font-bold text-accent-600">Create your account</h1>
      <p className="m-0 text-xl">This is for the parent or caregiver. Your child gets a profile in the next steps.</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="font-bold">
            Your name (optional)
          </label>
          <input id="name" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="font-bold">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <PasswordField id="password" label="Password (at least 10 characters)" value={password} onChange={setPassword} newPassword />
        <FormError message={error} />
        <Button type="submit" className="self-center" disabled={!valid || busy}>
          {busy ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <Link to="/login" className="self-center text-primary-600 underline">
        Already have an account? Sign in
      </Link>
    </main>
  );
}
