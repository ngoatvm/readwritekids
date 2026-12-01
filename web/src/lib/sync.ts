import { create } from 'zustand';
import { api } from './apiClient';
import { ApiError } from './apiError';
import { onAttemptRecorded, useLearnerStore } from '../stores/learnerStore';
import { useAuthStore } from '../stores/authStore';
import type { LessonAttempt, OutboxEvent, SyncResult } from '../types';

interface SyncState {
  status: 'idle' | 'syncing' | 'error';
  lastSyncedAt: string | null;
  error: string | null;
}

export const useSyncStore = create<SyncState>(() => ({ status: 'idle', lastSyncedAt: null, error: null }));

const BATCH_SIZE = 100;
let running = false;
let failures = 0;
let retryTimer: number | undefined;

/** Only the fields the server reads. The server works out the outcome itself. */
function payload(a: LessonAttempt) {
  return {
    id: a.id,
    lessonId: a.lessonId,
    startedAt: a.startedAt,
    finishedAt: a.finishedAt,
    steps: a.steps.map((s) => ({ stepId: s.stepId, items: s.items, errors: s.errors, hints: s.hints })),
  };
}

function fail(error: string, lastSyncedAt: string | null) {
  useSyncStore.setState({ status: 'error', error, lastSyncedAt });
}

/** 30 seconds, doubling each failure, at most 5 minutes. */
function scheduleRetry(message: string, lastSyncedAt: string | null) {
  failures++;
  fail(message, lastSyncedAt);
  window.clearTimeout(retryTimer);
  retryTimer = window.setTimeout(syncSoon, Math.min(30 * 2 ** (failures - 1), 300) * 1000);
}

/** Uploads queued lesson results. Never blocks learning: failures only schedule a retry. */
export async function syncNow(): Promise<void> {
  if (running) return;
  const auth = useAuthStore.getState();
  const learner = useLearnerStore.getState();
  if (auth.status !== 'authenticated' || !learner.child || !learner.consent) return;
  const pending = learner.outbox.filter((e) => !e.synced);
  if (pending.length === 0) return;
  running = true;
  window.clearTimeout(retryTimer);
  const last = useSyncStore.getState().lastSyncedAt;
  useSyncStore.setState({ status: 'syncing', error: null });
  try {
    // Each child's results go to that child's endpoint.
    const byChild = new Map<string, OutboxEvent[]>();
    for (const e of pending) {
      const id = e.payload.childId;
      byChild.set(id, [...(byChild.get(id) ?? []), e]);
    }
    for (const [childId, events] of byChild) {
      let latest: SyncResult | null = null;
      try {
        for (let i = 0; i < events.length; i += BATCH_SIZE) {
          const batch = events.slice(i, i + BATCH_SIZE);
          const result = await api.post<SyncResult>(`/api/children/${childId}/sync`, {
            events: batch.map((e) => ({ id: e.id, type: e.type, payload: payload(e.payload) })),
          });
          // APPLIED and DUPLICATE are stored. REJECTED can never succeed, so it is dropped too.
          useLearnerStore.getState().markEventsSynced(new Set(result.results.map((r) => r.eventId)));
          latest = result;
        }
      } catch (e) {
        const err = ApiError.from(e);
        if (!err.isNotFound) throw e;
        // That child is gone from the server. Its results can never be stored.
        useLearnerStore.getState().dropEventsFor(childId);
        await useLearnerStore.getState().restoreFromServer();
        continue;
      }
      // Skills computed while uploading would be overwritten, so only replace once nothing is waiting.
      const stillWaiting = useLearnerStore.getState().outbox.some((e) => !e.synced && e.payload.childId === childId);
      if (latest && !stillWaiting) useLearnerStore.getState().applyServerSkills(childId, latest.skills);
    }
    failures = 0;
    useSyncStore.setState({ status: 'idle', error: null, lastSyncedAt: new Date().toISOString() });
  } catch (e) {
    const err = ApiError.from(e);
    if (err.isUnauthorized) {
      fail('Sign in again to upload results.', last);
    } else if (err.code === 'CONSENT_REQUIRED') {
      fail('Consent is needed before results can be uploaded.', last);
      await useLearnerStore.getState().restoreFromServer();
    } else if (err.isRetryable) {
      scheduleRetry(err.isOffline ? 'Offline. Results are saved on this device.' : 'Could not sync. Will try again.', last);
    } else {
      fail(err.message, last);
    }
  } finally {
    running = false;
  }
}

/** Fire-and-forget trigger used after a lesson, on launch, when back online and when the tab returns. */
export function syncSoon() {
  void syncNow();
}

let started = false;

/** Wires up every moment an upload should be attempted. Call once at startup. */
export function startSyncTriggers() {
  if (started) return;
  started = true;
  onAttemptRecorded(syncSoon);
  window.addEventListener('online', syncSoon);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncSoon();
  });
  useAuthStore.subscribe((s, prev) => {
    if (s.status === 'authenticated' && prev.status !== 'authenticated') syncSoon();
  });
  // Another tab changed the learner data: pick it up instead of overwriting it later.
  window.addEventListener('storage', (e) => {
    if (e.key === 'learner-storage') void useLearnerStore.persist.rehydrate();
  });
}
