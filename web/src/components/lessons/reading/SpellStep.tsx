import React, { useMemo, useRef, useState } from 'react';
import { Button } from '../../common/Button';
import { GlyphButton } from '../../common/GlyphButton';
import { ProgressDots } from '../../common/ProgressDots';
import { PromptBubble } from '../../common/PromptBubble';
import { useLater } from '../../../hooks/lessons/useLater';
import { say } from '../../../lib/audio';
import { modelCue, soundCue } from '../../../lib/reading';
import { spellCue } from '../../../lib/writing';
import { StepFrame } from '../StepFrame';
import { shuffle, type StepOutput } from '../types';
import type { WritingStepProps } from './types';

/**
 * Writing step: Ollie says a word; the child taps a letter for each sound, in order.
 * Rules: a right letter fills the next box and says its sound. After 2 wrong letters in a
 * round, Ollie says the word sound by sound and the next right letter glows (a hint).
 * "Hear it again" is free.
 */
export const SpellStep: React.FC<WritingStepProps> = ({ lesson, cues, onDone }) => {
  const rounds = lesson.spellRounds;
  const [round, setRound] = useState(0);
  const [filled, setFilled] = useState(0);
  const [roundErrors, setRoundErrors] = useState(0);
  const [shake, setShake] = useState<number | null>(null);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const later = useLater();
  const r = rounds[round];
  const cue = spellCue(r.word);
  const tiles = useMemo(() => shuffle(r.tiles.map((l, id) => ({ id, l }))), [r]);
  const [used, setUsed] = useState<number[]>([]);
  const done = filled >= r.word.length;
  const want = r.word[filled];
  const glowId = roundErrors >= 2 && !done ? tiles.find((t) => t.l === want && !used.includes(t.id))?.id : undefined;
  const tap = (t: { id: number; l: string }) => {
    if (done || used.includes(t.id)) return;
    if (t.l === want) {
      tally.current.items++;
      setUsed([...used, t.id]);
      const n = filled + 1;
      setFilled(n);
      if (n < r.word.length) {
        void say(soundCue(t.l));
        return;
      }
      void say(cues.good);
      later(() => {
        setFilled(0);
        setRoundErrors(0);
        setUsed([]);
        if (round + 1 >= rounds.length) onDone(tally.current);
        else setRound(round + 1);
      }, 1100);
    } else {
      tally.current.errors++;
      setShake(t.id);
      const n = roundErrors + 1;
      setRoundErrors(n);
      if (n === 2) {
        tally.current.hints++;
        void say(modelCue(r.word));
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
      <div className="flex gap-2.5" role="group" aria-label={`Spelling: ${filled} of ${r.word.length} letters`}>
        {r.word.split('').map((ch, i) => (
          <span
            key={i}
            className={`grid h-[84px] w-[72px] place-items-center rounded-2xl border-4 border-dashed text-5xl font-bold ${
              i < filled ? 'border-success-500 bg-success-50 text-accent-600' : 'border-primary-200 bg-white text-transparent'
            }`}
            aria-hidden="true"
          >
            {i < filled ? ch : '?'}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="Letters">
        {tiles.map((t) => (
          <GlyphButton
            key={t.id}
            size="sm"
            aria-label={`Letter ${t.l}${used.includes(t.id) ? ', used' : ''}`}
            disabled={used.includes(t.id)}
            correct={used.includes(t.id)}
            glow={glowId === t.id}
            shake={shake === t.id}
            onAnimationEnd={() => setShake(null)}
            onClick={() => tap(t)}
          >
            {t.l}
          </GlyphButton>
        ))}
      </div>
      <ProgressDots total={rounds.length} at={round} />
    </StepFrame>
  );
};
