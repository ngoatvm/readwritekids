import React, { useMemo, useRef, useState } from 'react';
import { Button } from '../../common/Button';
import { GlyphButton } from '../../common/GlyphButton';
import { ProgressDots } from '../../common/ProgressDots';
import { PromptBubble } from '../../common/PromptBubble';
import { useLater } from '../../../hooks/lessons/useLater';
import { say } from '../../../lib/audio';
import { findCue } from '../../../lib/reading';
import { StepFrame } from '../StepFrame';
import { shuffle, type StepOutput } from '../types';
import type { ReadingStepProps } from './types';

/**
 * Reading step: Ollie says a word and the child finds it among three written words.
 * The prompt is spoken when each round starts. "Hear it again" is free.
 * Rules: after 2 errors in a round the right word glows (a hint).
 */
export const FindStep: React.FC<ReadingStepProps> = ({ lesson, cues, onDone }) => {
  const rounds = lesson.findRounds;
  const [round, setRound] = useState(0);
  const [roundErrors, setRoundErrors] = useState(0);
  const [ok, setOk] = useState(false);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const later = useLater();
  const r = rounds[round];
  const cue = findCue(r.word);
  const opts = useMemo(() => shuffle(r.opts), [r]);
  const pick = (w: string) => {
    if (ok) return;
    if (w === r.word) {
      tally.current.items++;
      setOk(true);
      void say(cues.good);
      later(() => {
        setOk(false);
        setRoundErrors(0);
        if (round + 1 >= rounds.length) onDone(tally.current);
        else setRound(round + 1);
      }, 1100);
    } else {
      tally.current.errors++;
      const n = roundErrors + 1;
      setRoundErrors(n);
      if (n === 2) {
        tally.current.hints++;
        void say(cues.findHint);
      } else {
        void say(cues.tryAgain);
      }
    }
  };
  return (
    <StepFrame>
      <PromptBubble key={round} cue={cue} />
      <Button variant="secondary" onClick={() => void say(cue)}>
        🔊 Hear it again
      </Button>
      <div className="flex flex-wrap justify-center gap-3.5" role="group" aria-label="Choose a word">
        {opts.map((w) => (
          <GlyphButton
            key={w}
            size="word"
            aria-label={`Word ${w}`}
            glow={roundErrors >= 2 && w === r.word && !ok}
            correct={ok && w === r.word}
            onClick={() => pick(w)}
          >
            {w}
          </GlyphButton>
        ))}
      </div>
      <ProgressDots total={rounds.length} at={round} />
    </StepFrame>
  );
};
