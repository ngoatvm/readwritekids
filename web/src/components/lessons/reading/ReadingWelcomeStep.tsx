import React from 'react';
import { Button } from '../../common/Button';
import { PromptBubble } from '../../common/PromptBubble';
import { StepFrame } from '../StepFrame';
import { NO_EVIDENCE } from '../types';
import type { ReadingStepProps } from './types';

/** Reading step 1: welcome. */
export const ReadingWelcomeStep: React.FC<ReadingStepProps> = ({ cues, onDone }) => (
  <StepFrame>
    <PromptBubble cue={cues.welcome} />
    <div className="text-8xl" aria-hidden="true">
      🦉📖
    </div>
    <Button size="lg" onClick={() => onDone(NO_EVIDENCE)}>
      Let's go ▶
    </Button>
  </StepFrame>
);
