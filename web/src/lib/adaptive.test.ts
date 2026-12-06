import { describe, expect, it } from 'vitest';
import { applyAttempt, lessonOutcome, updateSkill } from './adaptive';
import type { LessonAttempt, StepResult } from '../types';

const step = (stepId: string, items: number, errors = 0, hints = 0): StepResult => ({ stepId, items, errors, hints });
const attempt = (lessonId: string, steps: StepResult[]): LessonAttempt => ({
  id: 'a', lessonId, childId: 'c', startedAt: '2026-12-01T10:00:00Z', finishedAt: '2026-12-01T10:05:00Z', steps, outcome: 'secure',
});

describe('scoring (same rules as the backend)', () => {
  it('secure needs 80% accuracy and at most 2 hints', () => {
    expect(lessonOutcome('letter-a', [step('identify', 4, 1)])).toBe('secure'); // 80%
    expect(lessonOutcome('letter-a', [step('identify', 3, 1)])).toBe('developing'); // 75%
    expect(lessonOutcome('letter-a', [step('identify', 5, 0, 3)])).toBe('developing');
  });

  it('listening-only steps give no evidence', () => {
    expect(lessonOutcome('letter-a', [step('welcome', 0), step('hear', 0)])).toBe('developing');
    expect(applyAttempt({}, attempt('letter-a', [step('meet', 0)]))).toEqual({});
  });

  it('each step counts for its own lesson skills only', () => {
    const s = applyAttempt({}, attempt('letter-k', [step('identify', 3), step('word', 1, 3)]));
    expect(Object.keys(s).sort()).toEqual(['letter-recognition-K', 'letter-sound-k']);
    expect(s['letter-sound-k'].level).toBe('developing');
  });

  it('the pop game scores each letter on its own', () => {
    const s = applyAttempt({}, attempt('play-letters', [step('pop-m', 5), step('pop-d', 5, 3, 1)]));
    expect(s['letter-recognition-M'].level).toBe('consolidating');
    expect(s['letter-recognition-D'].level).toBe('developing');
  });

  it('review spacing: 1, 3, 7, 21 days; secure from stage 3; reset when not secure', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const days = (iso: string) => (new Date(iso).getTime() - now.getTime()) / 86_400_000;
    let s = updateSkill(undefined, 'x', 'secure', now);
    expect([s.stage, s.level, days(s.nextReview)]).toEqual([1, 'consolidating', 1]);
    s = updateSkill(s, 'x', 'secure', now);
    expect([s.stage, days(s.nextReview)]).toEqual([2, 3]);
    s = updateSkill(s, 'x', 'secure', now);
    expect([s.stage, s.level, days(s.nextReview)]).toEqual([3, 'secure', 7]);
    s = updateSkill(s, 'x', 'developing', now);
    expect([s.stage, s.level, days(s.nextReview)]).toEqual([0, 'developing', 1]);
  });
});
