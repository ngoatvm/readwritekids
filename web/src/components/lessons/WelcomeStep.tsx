import React from 'react';
import { Button } from '../common/Button';
import { PromptBubble } from '../common/PromptBubble';
import { CUES } from '../../lib/letterAContent';
import { StepFrame } from './StepFrame';
import { NO_EVIDENCE, type StepProps } from './types';

/** Step 1: welcome and introduction. */
export const WelcomeStep: React.FC<StepProps> = ({ onDone }) => (
  <StepFrame>
    <PromptBubble cue={CUES.welcome} />
    <div className="text-8xl" aria-hidden="true">
      🦉
    </div>
    <Button size="lg" onClick={() => onDone(NO_EVIDENCE)}>
      Let's go ▶
    </Button>
  </StepFrame>
);
