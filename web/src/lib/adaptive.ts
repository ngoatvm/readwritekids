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

/** Which lesson steps give evidence for which skill. Listening-only steps give none. */
export const STEP_SKILLS: Record<string, string[]> = {
  identify: ['letter-recognition-A'],
  play: ['letter-recognition-A'],
  word: ['letter-sound-a'],
  trace: ['letter-formation-A'],
};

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

export function skillOutcomes(steps: StepResult[]): Record<string, Outcome> {
  const bySkill: Record<string, StepResult[]> = {};
  for (const s of steps) for (const k of STEP_SKILLS[s.stepId] ?? []) (bySkill[k] ??= []).push(s);
  const out: Record<string, Outcome> = {};
  for (const [k, v] of Object.entries(bySkill)) out[k] = evaluateSkill(v);
  return out;
}

export function lessonOutcome(steps: StepResult[]): Outcome {
  const o = Object.values(skillOutcomes(steps));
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
  for (const [id, o] of Object.entries(skillOutcomes(attempt.steps))) {
    next[id] = updateSkill(skills[id], id, o, now);
  }
  return next;
}

export function isReviewDue(skills: Record<string, SkillState>, now = new Date()): boolean {
  return Object.values(skills).some((s) => new Date(s.nextReview) <= now);
}
