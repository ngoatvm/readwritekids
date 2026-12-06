import React, { useMemo, useRef, useState } from 'react';
import { GlyphButton } from '../common/GlyphButton';
import { PromptBubble } from '../common/PromptBubble';
import { useLater } from '../../hooks/lessons/useLater';
import { say } from '../../lib/audio';
import { StepFrame } from './StepFrame';
import { shuffle, type StepOutput, type StepProps } from './types';


/** Step 7: reinforcement game. Pop every capital and small letter. No timer, no lives. */
export const PlayStep: React.FC<StepProps> = ({ lesson, cues, onDone }) => {
  const { upper: U, lower: s } = lesson;
  const TARGETS = [U, s, U, s, U];
  const isTarget = (l: string) => l === U || l === s;
  const tiles = useMemo(
    () => shuffle([U, s, U, s, U, ...lesson.playOthers].map((l, id) => ({ id, l }))),
    [U, s, lesson.playOthers],
  );
  const [popped, setPopped] = useState<number[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const [glowId, setGlowId] = useState<number | null>(null);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const later = useLater();

  const tap = (t: { id: number; l: string }) => {
    if (popped.includes(t.id)) return;
    if (isTarget(t.l)) {
      tally.current.items++;
      const next = [...popped, t.id];
      setPopped(next);
      setGlowId(null);
      if (next.length === TARGETS.length) {
        void say(cues.playDone);
        later(() => onDone(tally.current), 1300);
      } else {
        void say(cues.pop);
      }
    } else {
      tally.current.errors++;
      setShake(t.id);
      void say(cues.playWrong);
      // After every 3 errors, make one remaining target letter glow.
      if (tally.current.errors % 3 === 0) {
        tally.current.hints++;
        const left = tiles.find((x) => isTarget(x.l) && !popped.includes(x.id));
        if (left) setGlowId(left.id);
      }
    }
  };

  return (
    <StepFrame>
      <PromptBubble cue={cues.playIntro} />
      <div className="flex flex-wrap justify-center gap-3">
        {tiles.map((t) => {
          const isPopped = popped.includes(t.id);
          return (
            <GlyphButton
              key={t.id}
              size="sm"
              glow={glowId === t.id}
              correct={isPopped}
              shake={shake === t.id}
              onAnimationEnd={() => setShake(null)}
              aria-label={`${t.l === t.l.toUpperCase() ? 'Capital' : 'Small'} ${t.l}${isPopped ? ', popped' : ''}`}
              onClick={() => tap(t)}
            >
              {isPopped ? '✨' : t.l}
            </GlyphButton>
          );
        })}
      </div>
      <p className="text-sm text-ink-soft">
        {popped.length} of {TARGETS.length} found
      </p>
    </StepFrame>
  );
};
