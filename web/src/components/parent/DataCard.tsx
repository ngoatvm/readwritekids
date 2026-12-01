import React, { useState } from 'react';
import { Button } from '../common/Button';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { PasswordConfirmDialog } from '../common/PasswordConfirmDialog';
import { friendlyError } from '../../lib/apiError';
import { friendlyDate } from '../../lib/dates';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../lib/apiClient';
import { useLearnerStore } from '../../stores/learnerStore';
import { DashboardSection } from './DashboardSection';

type Action = 'withdraw' | 'deleteChild' | 'signOut' | 'deleteAccount' | null;

/** Consent, deletion and sign-out. Every destructive action asks first. */
export const DataCard: React.FC = () => {
  const [action, setAction] = useState<Action>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const signedIn = useAuthStore((s) => s.status === 'authenticated');
  const signOut = useAuthStore((s) => s.signOut);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const consent = useLearnerStore((s) => s.consent);
  const child = useLearnerStore((s) => s.child);
  const pending = useLearnerStore((s) => s.outbox.filter((e) => !e.synced).length);
  const revokeConsent = useLearnerStore((s) => s.revokeConsent);
  const deleteChild = useLearnerStore((s) => s.deleteChild);
  const name = child?.nickname ?? 'your child';
  const download = () =>
    run(async () => {
      const data = await api.get<unknown>('/api/account/export');
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'readwrite-kids-data.json';
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Downloaded as readwrite-kids-data.json. It holds your email and the children's results, so keep it private.");
    });
  const needSignIn = () => setMessage('Sign in first to do this.');
  const ask = (a: Action, needsServer = true) => {
    setMessage(null);
    if (needsServer && !signedIn) return needSignIn();
    setAction(a);
  };
  const run = async (fn: () => Promise<void>) => {
    setAction(null);
    try {
      await fn();
    } catch (e) {
      setMessage(friendlyError(e));
    }
  };

  return (
    <DashboardSection title="Privacy and data">
      <p className="m-0">
        {consent ? `Consent given ${friendlyDate(consent.at)} (notice ${consent.version}).` : 'Consent: not given.'}
      </p>
      <div className="flex flex-col items-stretch gap-3 pt-2">
        <Button variant="secondary" disabled={!signedIn} onClick={() => void download()}>
          Download a copy of our data
        </Button>
        <Button variant="secondary" onClick={() => ask('withdraw')}>
          Withdraw consent
        </Button>
        <Button variant="danger" onClick={() => ask('deleteChild')}>
          {`Delete ${name}'s data`}
        </Button>
        <Button variant="secondary" onClick={() => ask('signOut', false)}>
          Sign out
        </Button>
        <Button variant="danger" onClick={() => ask('deleteAccount')}>
          Delete my account
        </Button>
      </div>
      {message && (
        <p role="alert" className="m-0 text-danger-600">
          {message}
        </p>
      )}

      {action === 'withdraw' && (
        <ConfirmDialog
          title="Withdraw consent?"
          message="Lessons stop until you give consent again. Saved progress is kept until you delete it."
          confirmLabel="Withdraw"
          cancelLabel="Cancel"
          onCancel={() => setAction(null)}
          onConfirm={() => void run(revokeConsent)}
        />
      )}
      {action === 'deleteChild' && (
        <ConfirmDialog
          danger
          title={`Delete ${name}'s data?`}
          message={`This permanently removes ${name}'s profile and all progress from your account and this device. It cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onCancel={() => setAction(null)}
          onConfirm={() => void run(deleteChild)}
        />
      )}
      {action === 'signOut' && (
        <ConfirmDialog
          danger={pending > 0}
          title="Sign out?"
          message={
            pending > 0
              ? `${pending} result(s) have not uploaded yet and will be lost if you sign out now. Sync first, or sign out anyway.`
              : `This removes ${name}'s data from this device. It stays safe in your account.`
          }
          confirmLabel="Sign out"
          cancelLabel="Cancel"
          onCancel={() => setAction(null)}
          onConfirm={() => void run(signOut)}
        />
      )}
      {action === 'deleteAccount' && (
        <PasswordConfirmDialog
          title="Delete your account?"
          message="This permanently deletes your account and every child profile and result. Type your password to confirm."
          confirmLabel="Delete everything"
          error={passwordError}
          onCancel={() => {
            setAction(null);
            setPasswordError(null);
          }}
          onConfirm={(password) => {
            setPasswordError(null);
            deleteAccount(password).catch((e) => setPasswordError(friendlyError(e)));
          }}
        />
      )}
    </DashboardSection>
  );
};
