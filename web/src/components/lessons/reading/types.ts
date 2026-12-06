import type { Cue } from '../../../lib/audio';
import type { ReadingCues, ReadingLesson } from '../../../lib/reading';
import type { WritingCues, WritingLesson } from '../../../lib/writing';
import type { StepOutput } from '../types';

export interface ReadingStepProps {
  lesson: ReadingLesson;
  cues: ReadingCues;
  onDone: (result: StepOutput) => void;
}

export interface WritingStepProps {
  lesson: WritingLesson;
  cues: WritingCues;
  onDone: (result: StepOutput) => void;
}

/** The welcome and model steps are shared by reading and writing lessons. */
export interface WordStepProps {
  lesson: { kind: 'reading' | 'writing'; modelWords: string[] };
  cues: { welcome: Cue; modelIntro: Cue; modelDone: Cue };
  onDone: (result: StepOutput) => void;
}
