import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/apiClient';
import { ApiError } from '../../lib/apiError';
import { localSkillStrand, localSkillTitle, type DashboardData } from '../../lib/dashboard';
import { useSyncStore } from '../../lib/sync';
import { useAuthStore } from '../../stores/authStore';
import { useLearnerStore } from '../../stores/learnerStore';
import type { ProgressResponse } from '../../types';

/**
 * Progress for the grown-ups area. Uses the server's view when it can be reached, otherwise the
 * copy saved on this device, so the screen always has something to show.
 */
export function useDashboard() {
  const childId = useLearnerStore((s) => s.child?.id);
  const authStatus = useAuthStore((s) => s.status);
  const attemptCount = useLearnerStore((s) => s.attempts.length);
  const lastSyncedAt = useSyncStore((s) => s.lastSyncedAt);

  return useQuery<DashboardData>({
    queryKey: ['dashboard', childId, authStatus, attemptCount, lastSyncedAt],
    enabled: !!childId,
    queryFn: async () => {
      if (authStatus === 'authenticated') {
        try {
          const p = await api.get<ProgressResponse>(`/api/children/${childId}/progress`);
          return {
            fromServer: true,
            attemptCount: p.attemptCount,
            lastActivity: p.lastActivityAt ?? null,
            skills: p.skills.map((s) => ({
              skillId: s.skillId,
              title: s.title,
              strand: s.strand,
              level: s.level,
              reviewDue: s.reviewDue,
            })),
            recent: p.recentAttempts.map((a) => ({ lessonId: a.lessonId, finishedAt: a.finishedAt, outcome: a.outcome })),
          };
        } catch (e) {
          if (!(e instanceof ApiError)) throw e;
          // Fall through to the local copy.
        }
      }
      const { attempts, skills } = useLearnerStore.getState();
      const sorted = [...attempts].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
      const now = Date.now();
      return {
        fromServer: false,
        attemptCount: attempts.length,
        lastActivity: sorted[0]?.finishedAt ?? null,
        skills: Object.values(skills).map((s) => ({
          skillId: s.skillId,
          title: localSkillTitle(s.skillId),
          strand: localSkillStrand(s.skillId),
          level: s.level,
          reviewDue: new Date(s.nextReview).getTime() <= now,
        })),
        recent: sorted.slice(0, 10).map((a) => ({ lessonId: a.lessonId, finishedAt: a.finishedAt, outcome: a.outcome })),
      };
    },
  });
}
