import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { secureLocalStorage } from '../lib/secureStorage';
import { api } from '../lib/apiClient';
import { ApiError } from '../lib/apiError';
import { applyAttempt } from '../lib/adaptive';
import { setMuted } from '../lib/audio';
import type {
  AgeBand,
  Caregiver,
  ChildProfile,
  ConsentStatus,
  Consent,
  LessonAttempt,
  OutboxEvent,
  ProgressResponse,
  ServerSkill,
  SkillState,
} from '../types';

interface ServerChild {
  id: string;
  nickname: string;
  avatar: string;
  ageBand: AgeBand;
  startLevel: ChildProfile['startLevel'];
}

/**
 * The child's data on this device, kept in step with the server.
 *
 * Lessons only read and write this local copy, so learning works offline. Setup (consent, child
 * profile) goes to the server first, and results are uploaded by lib/sync.
 */
interface ChildData {
  attempts: LessonAttempt[];
  skills: Record<string, SkillState>;
}
export const MAX_CHILDREN = 6;
interface LearnerStore {
  /** Caregiver account these records belong to. Another caregiver signing in starts clean. */
  ownerId: string | null;
  consent: Consent | null;
  /** The child who is learning now. */
  child: ChildProfile | null;
  /** Every child on the account, as last seen from the server. */
  children: ChildProfile[];
  /** Results for the active child. Other children's are parked in `perChild`. */
  attempts: LessonAttempt[];
  skills: Record<string, SkillState>;
  perChild: Record<string, ChildData>;
  /** Unsent results for any child. Each event carries its child's id. */
  outbox: OutboxEvent[];
  muted: boolean;

  onSignedIn: (caregiver: Caregiver) => Promise<void>;
  restoreFromServer: () => Promise<void>;
  loadConsentStatus: () => Promise<ConsentStatus>;
  acceptConsent: (version: string) => Promise<void>;
  /** `known` is how many placement letters the child recognised (0-3). It only sets the starting level. */
  createChild: (p: { nickname: string; avatar: string; ageBand: AgeBand }, known: number) => Promise<void>;
  /** Makes another child on the account the active one. Works offline for children already on this device. */
  switchChild: (childId: string) => Promise<void>;
  /** Deletes the active child on the server, then moves to another child if there is one. */
  deleteChild: () => Promise<void>;
  revokeConsent: () => Promise<void>;
  recordAttempt: (attempt: LessonAttempt) => void;
  markEventsSynced: (eventIds: Set<string>) => void;
  applyServerSkills: (childId: string, skills: ServerSkill[]) => void;
  /** Forgets unsent results for a child that no longer exists on the server. */
  dropEventsFor: (childId: string) => void;
  toggleMute: () => void;
  /** Removes everything stored about the child on this device. */
  wipeLocal: () => void;
}

const empty = {
  ownerId: null as string | null,
  consent: null as Consent | null,
  child: null as ChildProfile | null,
  children: [] as ChildProfile[],
  attempts: [] as LessonAttempt[],
  skills: {} as Record<string, SkillState>,
  perChild: {} as Record<string, ChildData>,
  outbox: [] as OutboxEvent[],
};

export const isOnboarded = (s: Pick<LearnerStore, 'consent' | 'child'>) => s.consent !== null && s.child !== null;

let afterAttemptRecorded: (() => void) | undefined;

/** lib/sync registers here so recording a lesson triggers an upload without a circular import. */
export function onAttemptRecorded(fn: () => void) {
  afterAttemptRecorded = fn;
}

const toLocalSkills = (skills: ServerSkill[]): Record<string, SkillState> =>
  Object.fromEntries(
    skills.map((k) => [
      k.skillId,
      {
        skillId: k.skillId,
        stage: k.stage,
        level: k.level,
        lastPracticed: k.lastPracticed,
        nextReview: k.nextReview,
      } satisfies SkillState,
    ]),
  );

async function loadChildData(childId: string): Promise<ChildData | null> {
  try {
    const p = await api.get<ProgressResponse>(`/api/children/${childId}/progress`);
    // Summaries only: enough to show what is finished. Steps stay on the server.
    const attempts: LessonAttempt[] = [...p.recentAttempts].reverse().map((a) => ({
      id: a.attemptId,
      lessonId: a.lessonId,
      childId,
      startedAt: a.finishedAt,
      finishedAt: a.finishedAt,
      steps: [],
      outcome: a.outcome,
    }));
    return { attempts, skills: toLocalSkills(p.skills) };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return null;
  }
}
const hasUnsent = (outbox: OutboxEvent[], childId: string) =>
  outbox.some((e) => !e.synced && e.payload.childId === childId);
export const useLearnerStore = create<LearnerStore>()(
  persist(
    (set, get) => ({
      ...empty,
      muted: false,

      onSignedIn: async (caregiver) => {
        if (get().ownerId !== caregiver.id) {
          set({ ...empty, ownerId: caregiver.id });
        }
        await get().restoreFromServer();
      },

      restoreFromServer: async () => {
        try {
          const [status, serverChildren] = await Promise.all([
            api.get<ConsentStatus>('/api/consents'),
            api.get<ServerChild[]>('/api/children'),
          ]);
          const active = status.consents.find((c) => c.version === status.currentVersion && !c.revokedAt);
          const consent: Consent | null =
            status.hasCurrentConsent && active
              ? { given: true, at: active.acceptedAt, version: active.version }
              : null;
          const children: ChildProfile[] = serverChildren.map((c) => ({ ...c }));
          const ids = new Set(children.map((c) => c.id));
          // Results for children deleted elsewhere can never be uploaded.
          const outbox = get().outbox.filter((e) => ids.has(e.payload.childId));
          const perChild = Object.fromEntries(Object.entries(get().perChild).filter(([id]) => ids.has(id)));
          const local = get().child;
          if (local && ids.has(local.id)) {
            set({ consent, children, outbox, perChild, child: children.find((c) => c.id === local.id)! });
            return;
          }
          // Deleted elsewhere, or a new device: start from the first child, if any.
          const first = children[0];
          if (!first) {
            set({ consent, children, child: null, attempts: [], skills: {}, perChild: {}, outbox: [] });
            return;
          }
          const data = perChild[first.id] ?? (await loadChildData(first.id)) ?? { attempts: [], skills: {} };
          delete perChild[first.id];
          set({ consent, children, child: first, attempts: data.attempts, skills: data.skills, perChild, outbox });
        } catch (e) {
          if (!(e instanceof ApiError)) throw e;
          // Offline or the server is unwell: keep working from the local copy.
        }
      },
      loadConsentStatus: () => api.get<ConsentStatus>('/api/consents'),

      acceptConsent: async (version) => {
        await api.post('/api/consents', { type: 'CHILD_DATA', version });
        set({ consent: { given: true, at: new Date().toISOString(), version } });
      },

      createChild: async (p, known) => {
        const created = await api.post<ServerChild>('/api/children', {
          ...p,
          startLevel: known >= 3 ? 'letters-some' : 'letters-new',
        });
        set((s) => ({
          children: [...s.children.filter((c) => c.id !== created.id), { ...created }],
          perChild: s.child ? { ...s.perChild, [s.child.id]: { attempts: s.attempts, skills: s.skills } } : s.perChild,
          child: { ...created },
          attempts: [],
          skills: {},
        }));
      },
      switchChild: async (childId) => {
        const s = get();
        if (s.child?.id === childId) return;
        const target = s.children.find((c) => c.id === childId);
        if (!target) return;
        const parked: Record<string, ChildData> = { ...s.perChild };
        if (s.child) parked[s.child.id] = { attempts: s.attempts, skills: s.skills };
        // Unsent results mean this device is newer than the server for that child.
        let data: ChildData | null = parked[childId] ?? null;
        if (!data || !hasUnsent(s.outbox, childId)) {
          const fresh = await loadChildData(childId);
          data = fresh ?? data;
        }
        data ??= { attempts: [], skills: {} };
        delete parked[childId];
        set({ child: target, attempts: data.attempts, skills: data.skills, perChild: parked });
      },
      deleteChild: async () => {
        const child = get().child;
        if (!child) return;
        await api.delete(`/api/children/${child.id}`);
        const rest = get().children.filter((c) => c.id !== child.id);
        const outbox = get().outbox.filter((e) => e.payload.childId !== child.id);
        const next = rest[0];
        if (!next) {
          set({ children: [], child: null, attempts: [], skills: {}, perChild: {}, outbox });
          return;
        }
        const parked = { ...get().perChild };
        const data = parked[next.id] ?? (await loadChildData(next.id)) ?? { attempts: [], skills: {} };
        delete parked[next.id];
        set({ children: rest, child: next, attempts: data.attempts, skills: data.skills, perChild: parked, outbox });
      },
      revokeConsent: async () => {
        const status = await api.get<ConsentStatus>('/api/consents');
        const active = status.consents.find((c) => c.version === status.currentVersion && !c.revokedAt);
        if (active) await api.post(`/api/consents/${active.id}/revoke`, {});
        set({ consent: null });
      },

      recordAttempt: (attempt) => {
        set((s) => ({
          attempts: [...s.attempts, attempt],
          skills: applyAttempt(s.skills, attempt),
          outbox: [
            ...s.outbox,
            {
              id: crypto.randomUUID(),
              type: 'lesson_attempt',
              payload: attempt,
              createdAt: new Date().toISOString(),
              synced: false,
            },
          ],
        }));
        afterAttemptRecorded?.();
      },

      markEventsSynced: (ids) =>
        set((s) => ({ outbox: s.outbox.map((e) => (ids.has(e.id) ? { ...e, synced: true } : e)) })),

      applyServerSkills: (childId, skills) =>
        set((s) =>
          s.child?.id === childId
            ? { skills: toLocalSkills(skills) }
            : { perChild: { ...s.perChild, [childId]: { attempts: s.perChild[childId]?.attempts ?? [], skills: toLocalSkills(skills) } } },
        ),
      dropEventsFor: (childId) => set((s) => ({ outbox: s.outbox.filter((e) => e.payload.childId !== childId) })),

      toggleMute: () =>
        set((s) => {
          setMuted(!s.muted);
          return { muted: !s.muted };
        }),

      wipeLocal: () => {
        setMuted(false);
        set({ ...empty, muted: false });
        void useLearnerStore.persist.clearStorage();
      },
    }),
    {
      name: 'learner-storage',
      storage: createJSONStorage(secureLocalStorage),
      partialize: (s) => ({
        ownerId: s.ownerId,
        consent: s.consent,
        child: s.child,
        children: s.children,
        attempts: s.attempts,
        skills: s.skills,
        perChild: s.perChild,
        outbox: s.outbox,
        muted: s.muted,
      }),
      // Data saved before several children were supported has no list: start it from the one child.
      merge: (persisted, current) => {
        const merged = { ...current, ...(persisted as Partial<LearnerStore>) };
        if (merged.child && !merged.children?.some((c) => c.id === merged.child!.id)) {
          merged.children = [...(merged.children ?? []), merged.child];
        }
        merged.children ??= [];
        merged.perChild ??= {};
        return merged;
      },
      onRehydrateStorage: () => (state) => {
        if (state) setMuted(state.muted);
      },
    },
  ),
);

/** Resolves once the saved copy has been read (reading is asynchronous because it is encrypted). */
export const learnerReady = (): Promise<void> =>
  new Promise((resolve) => {
    if (useLearnerStore.persist.hasHydrated()) resolve();
    else useLearnerStore.persist.onFinishHydration(() => resolve());
  });
