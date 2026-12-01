import React from 'react';
import { Button } from '../common/Button';
import { friendlyDate } from '../../lib/dates';
import { syncNow, useSyncStore } from '../../lib/sync';
import { useAuthStore } from '../../stores/authStore';
import { useLearnerStore } from '../../stores/learnerStore';
import { DashboardSection } from './DashboardSection';

export const SyncCard: React.FC = () => {
  const pending = useLearnerStore((s) => s.outbox.filter((e) => !e.synced).length);
  const sync = useSyncStore();
  const signedIn = useAuthStore((s) => s.status === 'authenticated');
  const busy = sync.status === 'syncing';
  return (
    <DashboardSection title="Sync">
      <p className="m-0">{pending === 0 ? 'Everything is saved to your account.' : `${pending} result(s) waiting to upload.`}</p>
      {sync.lastSyncedAt && <p className="m-0 text-sm text-ink-soft">Last synced {friendlyDate(sync.lastSyncedAt)}.</p>}
      {sync.error && <p className="m-0 text-sm text-ink-soft">{sync.error}</p>}
      <Button variant="secondary" className="self-start" disabled={!signedIn || busy} onClick={() => void syncNow()}>
        {busy ? 'Syncing…' : 'Sync now'}
      </Button>
    </DashboardSection>
  );
};
