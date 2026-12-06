import React, { useMemo, useRef, useState } from 'react';
import { GlyphButton } from '../common/GlyphButton';
import { ProgressDots } from '../common/ProgressDots';
import { PromptBubble } from '../common/PromptBubble';
import { useLater } from '../../hooks/lessons/useLater';
import { say } from '../../lib/audio';
import { StepFrame } from './StepFrame';
import { shuffle, type StepOutput, type StepProps } from './types';


/**
 * Step 4: identify the letter.
 * Rules: after 2 errors in a round the answer glows (a hint); after 3 the round drops to
 * two choices. Errors never cost the child anything.
 */
export const IdentifyStep: React.FC<StepProps> = ({ lesson, cues, onDone }) => {
  const rounds = lesson.identifyRounds;
  const [round, setRound] = useState(0);
  const [roundErrors, setRoundErrors] = useState(0);
  const [ok, setOk] = useState(false);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const later = useLater();
  const r = rounds[round];
  const cue = r.target === lesson.upper ? cues.identifyUpper : cues.identifyLower;

  const hint = roundErrors >= 2;
  const simplified = roundErrors >= 3;
  const display = useMemo(
    () => shuffle(simplified ? [r.target, r.opts.find((o) => o !== r.target)!] : r.opts),
    [r, simplified],
  );

  const pick = (o: string) => {
    if (ok) return;
    if (o === r.target) {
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
        void say(cues.identifyHint);
      } else {
        void say(cues.tryAgain);
      }
    }
  };

  return (
    <StepFrame>
      <PromptBubble key={round} cue={cue} />
      <div className="flex flex-wrap justify-center gap-3.5" role="group" aria-label="Choose a letter">
        {display.map((o) => (
          <GlyphButton
            key={o}
            glow={hint && o === r.target && !ok}
            correct={ok && o === r.target}
            aria-label={o === o.toUpperCase() ? `Capital ${o}` : `Small ${o}`}
            onClick={() => pick(o)}
          >
            {o}
          </GlyphButton>
        ))}
      </div>
      <ProgressDots total={rounds.length} at={round} />
    </StepFrame>
  );
};
