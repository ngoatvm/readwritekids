import { isReviewDue } from '../../lib/adaptive';
import { useLearnerStore } from '../../stores/learnerStore';
import type { Outcome } from '../../types';

/** Where the child stands on Letter A: finished, due for review, and the latest outcome. */
export function useLetterAStatus(): { done: boolean; due: boolean; outcome: Outcome | undefined } {
  const attempts = useLearnerStore((s) => s.attempts);
  const skills = useLearnerStore((s) => s.skills);
  const mine = attempts.filter((a) => a.lessonId === 'letter-a');
  const done = mine.length > 0;
  return { done, due: done && isReviewDue(skills), outcome: mine[mine.length - 1]?.outcome };
}
