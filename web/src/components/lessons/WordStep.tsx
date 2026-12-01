import React, { useMemo, useRef, useState } from 'react';
import { Button } from '../common/Button';
import { GlyphButton } from '../common/GlyphButton';
import { PromptBubble } from '../common/PromptBubble';
import { useLater } from '../../hooks/lessons/useLater';
import { say } from '../../lib/audio';
import { CUES, LETTER_A } from '../../lib/letterAContent';
import { StepFrame } from './StepFrame';
import { shuffle, type StepOutput, type StepProps } from './types';

/**
 * Step 6: connect the letter to the reviewed example word.
 * Picture-based sound task only. No word building or decoding.
 */
export const WordStep: React.FC<StepProps> = ({ onDone }) => {
  const [phase, setPhase] = useState<'intro' | 'ask'>('intro');
  const [errors, setErrors] = useState(0);
  const [ok, setOk] = useState(false);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const later = useLater();
  const choices = useMemo(() => shuffle(LETTER_A.wordChoices), []);

  if (phase === 'intro') {
    return (
      <StepFrame>
        <PromptBubble cue={CUES.wordIntro} />
        <div className="flex flex-col items-center gap-1 rounded-card bg-white px-8 py-5 shadow-card">
          <span className="text-8xl" aria-hidden="true">
            {LETTER_A.exampleWord.emoji}
          </span>
          <span className="text-5xl font-bold text-accent-600" aria-hidden="true">
            Aa
          </span>
          <span className="text-2xl font-bold">{LETTER_A.exampleWord.word}</span>
        </div>
        <Button size="lg" onClick={() => setPhase('ask')}>
          Next ▶
        </Button>
      </StepFrame>
    );
  }

  const pick = (correct: boolean) => {
    if (ok) return;
    if (correct) {
      tally.current.items++;
      setOk(true);
      void say(CUES.good);
      later(() => onDone(tally.current), 1100);
    } else {
      tally.current.errors++;
      const n = errors + 1;
      setErrors(n);
      if (n === 2) tally.current.hints++;
      void say(CUES.wordWrong);
    }
  };

  return (
    <StepFrame>
      <PromptBubble cue={CUES.wordAsk} />
      <div className="flex flex-wrap justify-center gap-3.5">
        {choices.map((c) => (
          <GlyphButton
            key={c.word}
            aria-label={c.word}
            glow={errors >= 2 && c.correct && !ok}
            correct={ok && c.correct}
            onClick={() => pick(c.correct)}
          >
            <span aria-hidden="true">{c.emoji}</span>
          </GlyphButton>
        ))}
      </div>
    </StepFrame>
  );
};
