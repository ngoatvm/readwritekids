import { stepEvidence } from './lessons';
import type { LessonAttempt, Outcome, SkillLevel, SkillState, StepResult } from '../types';

/**
 * Transparent, rule-based adaptation. No black-box scoring, no diagnosis.
 * Rules:
 *  - A skill is "secure" for a session when accuracy >= 80% and hints <= 2.
 *  - Secure: advance the review stage and space the next review further out.
 *  - Not yet secure: reset to stage 0 and review again tomorrow with extra support.
 */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 21];
export const MIN_ACCURACY = 0.8;
export const MAX_HINTS = 2;
const DAY = 86_400_000;

export function accuracy(steps: StepResult[]): number {
  const items = steps.reduce((n, s) => n + s.items, 0);
  const errors = steps.reduce((n, s) => n + s.errors, 0);
  return items + errors === 0 ? 0 : items / (items + errors);
}

export function evaluateSkill(steps: StepResult[]): Outcome {
  if (steps.length === 0) return 'developing';
  const hints = steps.reduce((n, s) => n + s.hints, 0);
  return accuracy(steps) >= MIN_ACCURACY && hints <= MAX_HINTS ? 'secure' : 'developing';
}

/** Per-skill outcome of one attempt. Which step counts for which skill comes from the lesson. */
export function skillOutcomes(lessonId: string, steps: StepResult[]): Record<string, Outcome> {
  const evidence = stepEvidence(lessonId);
  const bySkill: Record<string, StepResult[]> = {};
  for (const s of steps) for (const k of evidence[s.stepId] ?? []) (bySkill[k] ??= []).push(s);
  const out: Record<string, Outcome> = {};
  for (const [k, v] of Object.entries(bySkill)) out[k] = evaluateSkill(v);
  return out;
}

export function lessonOutcome(lessonId: string, steps: StepResult[]): Outcome {
  const o = Object.values(skillOutcomes(lessonId, steps));
  return o.length > 0 && o.every((x) => x === 'secure') ? 'secure' : 'developing';
}

function levelFor(stage: number, outcome: Outcome): SkillLevel {
  if (outcome === 'developing') return 'developing';
  return stage >= 3 ? 'secure' : 'consolidating';
}

export function updateSkill(
  prev: SkillState | undefined,
  skillId: string,
  outcome: Outcome,
  now: Date,
): SkillState {
  const stage = outcome === 'secure' ? Math.min((prev?.stage ?? 0) + 1, REVIEW_INTERVAL_DAYS.length) : 0;
  const days = REVIEW_INTERVAL_DAYS[Math.max(stage - 1, 0)];
  return {
    skillId,
    stage,
    level: levelFor(stage, outcome),
    lastPracticed: now.toISOString(),
    nextReview: new Date(now.getTime() + days * DAY).toISOString(),
  };
}

export function applyAttempt(
  skills: Record<string, SkillState>,
  attempt: LessonAttempt,
  now = new Date(),
): Record<string, SkillState> {
  const next = { ...skills };
  for (const [id, o] of Object.entries(skillOutcomes(attempt.lessonId, attempt.steps))) {
    next[id] = updateSkill(skills[id], id, o, now);
  }
  return next;
}
