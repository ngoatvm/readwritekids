import React from 'react';
import { Button } from '../../common/Button';
import { PromptBubble } from '../../common/PromptBubble';
import { StepFrame } from '../StepFrame';
import { NO_EVIDENCE } from '../types';
import type { WordStepProps } from './types';

/** Reading and writing step 1: welcome. */
export const ReadingWelcomeStep: React.FC<WordStepProps> = ({ lesson, cues, onDone }) => (
  <StepFrame>
    <PromptBubble cue={cues.welcome} />
    <div className="text-8xl" aria-hidden="true">
      {lesson.kind === 'writing' ? '🦉✏️' : '🦉📖'}
    </div>
    <Button size="lg" onClick={() => onDone(NO_EVIDENCE)}>
      Let's go ▶
    </Button>
  </StepFrame>
);
