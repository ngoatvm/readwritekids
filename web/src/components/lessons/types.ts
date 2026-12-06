import type { LessonCues, LetterLesson } from '../../lib/letters';

/** What a lesson step reports when the child finishes it. */
export interface StepOutput {
  items: number;
  errors: number;
  hints: number;
}

export interface StepProps {
  /** The letter being taught and everything the lesson says about it. */
  lesson: LetterLesson;
  cues: LessonCues;
  onDone: (result: StepOutput) => void;
}

export const NO_EVIDENCE: StepOutput = { items: 0, errors: 0, hints: 0 };

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
