import React, { useState } from 'react';
import { Button } from '../common/Button';
import { api } from '../../lib/apiClient';
import { friendlyError } from '../../lib/apiError';
import { useAuthStore } from '../../stores/authStore';
import { DashboardSection } from './DashboardSection';

/** Asks the caregiver to confirm their email. Lessons are never blocked by it. */
export const VerifyEmailCard: React.FC = () => {
  const caregiver = useAuthStore((s) => s.caregiver);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!caregiver || caregiver.emailVerified !== false) return null;
  const resend = async () => {
    setBusy(true);
    try {
      await api.post('/api/auth/resend-verification', {});
      setMessage(`If it is not there already, we sent a new link to ${caregiver.email}. Check your spam folder too.`);
    } catch (e) {
      setMessage(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <DashboardSection title="Confirm your email">
      <p className="m-0">
        Confirm {caregiver.email} so you can get back in if you forget your password. Open the link we emailed you.
      </p>
      <Button variant="secondary" className="self-start" disabled={busy} onClick={() => void resend()}>
        Send the link again
      </Button>
      {message && (
        <p role="status" className="m-0 text-sm text-ink-soft">
          {message}
        </p>
      )}
    </DashboardSection>
  );
};
