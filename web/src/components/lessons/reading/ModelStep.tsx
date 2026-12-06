import React, { useState } from 'react';
import { Button } from '../../common/Button';
import { PromptBubble } from '../../common/PromptBubble';
import { say } from '../../../lib/audio';
import { modelCue } from '../../../lib/reading';
import { StepFrame } from '../StepFrame';
import { NO_EVIDENCE } from '../types';
import type { WordStepProps } from './types';
import { WordTiles } from './WordTiles';

/** Reading and writing step 2: Ollie models a word sound by sound. Tap a word to hear its sounds, then the word. No evidence. */
export const ModelStep: React.FC<WordStepProps> = ({ lesson, cues, onDone }) => {
  const [heard, setHeard] = useState<string[]>([]);
  const all = lesson.modelWords.every((w) => heard.includes(w));
  return (
    <StepFrame>
      <PromptBubble cue={all ? cues.modelDone : cues.modelIntro} />
      <div className="flex flex-col items-center gap-4">
        {lesson.modelWords.map((w) => (
          <button
            key={w}
            type="button"
            aria-label={`Hear ${w}`}
            onClick={() => void say(modelCue(w)).then(() => setHeard((h) => (h.includes(w) ? h : [...h, w])))}
            className="flex items-center gap-3 rounded-card bg-white p-3 shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400"
          >
            <WordTiles word={w} lit={heard.includes(w) ? w.split('').map((_, i) => i) : []} />
            <span className="text-3xl" aria-hidden="true">
              🔊
            </span>
          </button>
        ))}
      </div>
      <Button size="lg" disabled={!all} onClick={() => onDone(NO_EVIDENCE)}>
        Next ▶
      </Button>
    </StepFrame>
  );
};
