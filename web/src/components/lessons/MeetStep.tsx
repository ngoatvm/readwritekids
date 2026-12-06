import React, { useState } from 'react';
import { Button } from '../common/Button';
import { GlyphButton } from '../common/GlyphButton';
import { PromptBubble } from '../common/PromptBubble';
import { say } from '../../lib/audio';
import { StepFrame } from './StepFrame';
import { NO_EVIDENCE, type StepProps } from './types';

/** Step 2: meet the capital and small letter. */
export const MeetStep: React.FC<StepProps> = ({ lesson, cues, onDone }) => {
  const [seen, setSeen] = useState({ upper: false, lower: false });
  const both = seen.upper && seen.lower;

  return (
    <StepFrame>
      <PromptBubble cue={both ? cues.meetDone : cues.meetIntro} />
      <div className="flex gap-4">
        {(['upper', 'lower'] as const).map((k) => (
          <GlyphButton
            key={k}
            size="lg"
            correct={seen[k]}
            aria-label={k === 'upper' ? `Capital ${lesson.upper}` : `Small ${lesson.lower}`}
            onClick={() => {
              // Update after the audio ends so the next prompt does not cut it off.
              void say(k === 'upper' ? cues.upper : cues.lower).then(() => setSeen((s) => ({ ...s, [k]: true })));
            }}
          >
            {k === 'upper' ? lesson.upper : lesson.lower}
          </GlyphButton>
        ))}
      </div>
      <Button size="lg" disabled={!both} onClick={() => onDone(NO_EVIDENCE)}>
        Next ▶
      </Button>
    </StepFrame>
  );
};
