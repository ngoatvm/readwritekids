import React, { useMemo, useRef, useState } from 'react';
import { GlyphButton } from '../../common/GlyphButton';
import { ProgressDots } from '../../common/ProgressDots';
import { PromptBubble } from '../../common/PromptBubble';
import { useLater } from '../../../hooks/lessons/useLater';
import { say } from '../../../lib/audio';
import { WORD_PICTURES, modelCue, soundCue } from '../../../lib/reading';
import { StepFrame } from '../StepFrame';
import { shuffle, type StepOutput } from '../types';
import type { ReadingStepProps } from './types';
import { WordTiles } from './WordTiles';

/**
 * Reading step: blend the sounds and pick the matching picture.
 * Rules: tapping letters is always allowed and never counts against the child. After 2 wrong
 * pictures in a round, Ollie says the whole word and the right picture glows (a hint).
 */
export const BlendStep: React.FC<ReadingStepProps> = ({ lesson, cues, onDone }) => {
  const rounds = lesson.blendRounds;
  const [round, setRound] = useState(0);
  const [roundErrors, setRoundErrors] = useState(0);
  const [lit, setLit] = useState<number[]>([]);
  const [ok, setOk] = useState(false);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const later = useLater();
  const r = rounds[round];
  const choices = useMemo(() => shuffle(r.choices), [r]);
  const tapLetter = (i: number) => {
    setLit((l) => (l.includes(i) ? l : [...l, i]));
    void say(soundCue(r.word[i]));
  };
  const pick = (w: string) => {
    if (ok) return;
    if (w === r.word) {
      tally.current.items++;
      setOk(true);
      void say(cues.good);
      later(() => {
        setOk(false);
        setRoundErrors(0);
        setLit([]);
        if (round + 1 >= rounds.length) onDone(tally.current);
        else setRound(round + 1);
      }, 1100);
    } else {
      tally.current.errors++;
      const n = roundErrors + 1;
      setRoundErrors(n);
      if (n === 2) {
        tally.current.hints++;
        void say(modelCue(r.word));
      } else {
        void say(cues.blendWrong);
      }
    }
  };
  return (
    <StepFrame>
      <PromptBubble cue={cues.blendIntro} />
      <WordTiles key={round} word={r.word} lit={lit} onTapLetter={tapLetter} />
      <div className="flex flex-wrap justify-center gap-3.5" role="group" aria-label="Choose a picture">
        {choices.map((w) => (
          <GlyphButton
            key={w}
            aria-label={`Picture: ${w}`}
            glow={roundErrors >= 2 && w === r.word && !ok}
            correct={ok && w === r.word}
            onClick={() => pick(w)}
          >
            <span aria-hidden="true">{WORD_PICTURES[w]}</span>
          </GlyphButton>
        ))}
      </div>
      <ProgressDots total={rounds.length} at={round} />
    </StepFrame>
  );
};
