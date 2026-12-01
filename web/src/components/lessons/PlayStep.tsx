import React, { useMemo, useRef, useState } from 'react';
import { GlyphButton } from '../common/GlyphButton';
import { PromptBubble } from '../common/PromptBubble';
import { useLater } from '../../hooks/lessons/useLater';
import { say } from '../../lib/audio';
import { CUES } from '../../lib/letterAContent';
import { StepFrame } from './StepFrame';
import { shuffle, type StepOutput, type StepProps } from './types';

const TARGETS = ['A', 'a', 'A', 'a', 'A'];
const OTHERS = ['O', 'o', 'T', 't', 'M', 's', 'L'];
const isTarget = (l: string) => l === 'A' || l === 'a';

/** Step 7: reinforcement game. Pop every A and a. No timer, no lives. */
export const PlayStep: React.FC<StepProps> = ({ onDone }) => {
  const tiles = useMemo(() => shuffle([...TARGETS, ...OTHERS].map((l, id) => ({ id, l }))), []);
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
        void say(CUES.playDone);
        later(() => onDone(tally.current), 1300);
      } else {
        void say({ id: 'pop', text: '', speak: 'Pop!' });
      }
    } else {
      tally.current.errors++;
      setShake(t.id);
      void say(CUES.playWrong);
      // After every 3 errors, make one remaining A/a glow.
      if (tally.current.errors % 3 === 0) {
        tally.current.hints++;
        const left = tiles.find((x) => isTarget(x.l) && !popped.includes(x.id));
        if (left) setGlowId(left.id);
      }
    }
  };

  return (
    <StepFrame>
      <PromptBubble cue={CUES.playIntro} />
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
