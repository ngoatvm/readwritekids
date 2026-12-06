import React, { useState } from 'react';
import { Button } from '../common/Button';
import { GlyphButton } from '../common/GlyphButton';
import { PromptBubble } from '../common/PromptBubble';
import { say } from '../../lib/audio';
import { StepFrame } from './StepFrame';
import { NO_EVIDENCE, type StepProps } from './types';

/** Step 3: hear the target sound. No speech recognition: the child says it aloud and taps when done. */
export const HearStep: React.FC<StepProps> = ({ lesson, cues, onDone }) => {
  const [heard, setHeard] = useState(false);
  const [said, setSaid] = useState(false);

  return (
    <StepFrame>
      <PromptBubble cue={heard ? cues.hearSay : cues.hearIntro} />
      <GlyphButton
        size="xl"
        aria-label={`Hear the sound ${lesson.lower}, as in ${lesson.exampleWord.word}`}
        onClick={() => void say(cues.sound).then(() => setHeard(true))}
      >
        <span>{lesson.lower}</span>
        <span className="text-3xl" aria-hidden="true">
          🔊
        </span>
      </GlyphButton>
      {heard && !said && <Button onClick={() => setSaid(true)}>I said it!</Button>}
      {said && (
        <Button size="lg" onClick={() => onDone(NO_EVIDENCE)}>
          Next ▶
        </Button>
      )}
    </StepFrame>
  );
};
