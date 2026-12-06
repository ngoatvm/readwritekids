import React, { useRef, useState } from 'react';
import { ProgressDots } from '../common/ProgressDots';
import { PromptBubble } from '../common/PromptBubble';
import { useLater } from '../../hooks/lessons/useLater';
import { say } from '../../lib/audio';
import { LETTER_FORMS, strokeMatches, toPath, type Pt } from '../../lib/tracing';
import { StepFrame } from './StepFrame';
import type { StepOutput, StepProps } from './types';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Step 5: trace the capital, then the small letter, with a finger.
 * Rule: after 2 missed attempts at a stroke, an animated dot shows the path and the
 * tolerance widens.
 */
export const TraceStep: React.FC<StepProps> = ({ lesson, cues, onDone }) => {
  const FORMS = [LETTER_FORMS[lesson.upper], LETTER_FORMS[lesson.lower]];
  const [formIdx, setFormIdx] = useState(0);
  const [strokeIdx, setStrokeIdx] = useState(0);
  const [fails, setFails] = useState(0);
  const [live, setLive] = useState<Pt[]>([]);
  const [finished, setFinished] = useState(false);
  const pts = useRef<Pt[]>([]);
  const tally = useRef<StepOutput>({ items: 0, errors: 0, hints: 0 });
  const svg = useRef<SVGSVGElement>(null);
  const later = useLater();

  const form = FORMS[formIdx];
  const stroke = form.strokes[strokeIdx];
  const helping = fails >= 2;
  const tol = helping ? 15 : 10;

  const toLocal = (e: React.PointerEvent): Pt => {
    const b = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 };
  };

  const down = (e: React.PointerEvent) => {
    if (finished || !stroke) return;
    svg.current!.setPointerCapture(e.pointerId);
    pts.current = [toLocal(e)];
    setLive(pts.current);
  };
  const move = (e: React.PointerEvent) => {
    if (pts.current.length === 0) return;
    pts.current = [...pts.current, toLocal(e)];
    setLive(pts.current);
  };
  const up = () => {
    const user = pts.current;
    pts.current = [];
    setLive([]);
    if (user.length < 3 || !stroke) return;
    if (strokeMatches(stroke.pts, user, tol)) {
      tally.current.items++;
      setFails(0);
      if (strokeIdx + 1 < form.strokes.length) {
        setStrokeIdx(strokeIdx + 1);
        return;
      }
      void say(cues.traceDone);
      setStrokeIdx(form.strokes.length); // all strokes of this form done
      if (formIdx + 1 < FORMS.length) {
        later(() => {
          setFormIdx(formIdx + 1);
          setStrokeIdx(0);
        }, 900);
      } else {
        setFinished(true);
        later(() => onDone(tally.current), 1200);
      }
    } else {
      tally.current.errors++;
      const n = fails + 1;
      setFails(n);
      if (n === 2) {
        tally.current.hints++;
        void say(cues.traceHelp);
      }
    }
  };

  const start = stroke?.pts[0];
  const demoPath = stroke ? toPath(stroke.pts) : '';

  return (
    <StepFrame>
      <PromptBubble key={formIdx} cue={formIdx === 0 ? cues.traceUpper : cues.traceLower} />
      <svg
        ref={svg}
        viewBox="0 0 100 100"
        role="img"
        aria-label={`Tracing area for ${formIdx === 0 ? `capital ${lesson.upper}` : `small ${lesson.lower}`}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="aspect-square w-[min(86vw,380px)] touch-none select-none rounded-card bg-white shadow-card"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {form.strokes.map((s, i) =>
          i < strokeIdx ? (
            <path key={i} d={toPath(s.pts)} stroke="#2f9e5f" strokeWidth="9" />
          ) : (
            <path key={i} d={toPath(s.pts)} stroke="#d6dcf0" strokeWidth="9" strokeDasharray="1 12" />
          ),
        )}
        {stroke && start && (
          <>
            <path d={demoPath} stroke="#9db4f2" strokeWidth="9" strokeDasharray="1 10" />
            <circle cx={start.x} cy={start.y} r="4.5" fill="#ffc933" stroke="#14338f" strokeWidth="1" />
            <text x={start.x} y={start.y + 1.8} fontSize="5" fontWeight="700" fill="#14338f" textAnchor="middle" stroke="none">
              {strokeIdx + 1}
            </text>
            {helping && !reducedMotion() && (
              <circle r="3.5" fill="#0e9f94" stroke="none">
                <animateMotion dur="2s" repeatCount="indefinite" path={demoPath} />
              </circle>
            )}
          </>
        )}
        {live.length > 1 && <path d={toPath(live)} stroke="#1f4fd8" strokeWidth="8" />}
      </svg>
      <ProgressDots total={FORMS.length} at={formIdx} />
    </StepFrame>
  );
};
