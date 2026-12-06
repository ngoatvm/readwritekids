import type { ReadingCues, ReadingLesson } from '../../../lib/reading';
import type { StepOutput } from '../types';

export interface ReadingStepProps {
  lesson: ReadingLesson;
  cues: ReadingCues;
  onDone: (result: StepOutput) => void;
}
