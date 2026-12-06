import React, { useMemo, useRef, useState } from 'react';
import { Button } from '../common/Button';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { PromptBubble } from '../common/PromptBubble';
import { lessonOutcome } from '../../lib/adaptive';
import type { Cue } from '../../lib/audio';
import type { Lesson } from '../../lib/lessons';
import { lessonCues, wellDoneText } from '../../lib/letters';
import { readingCues, readingWellDone } from '../../lib/reading';
import { writingCues, writingWellDone } from '../../lib/writing';
import { SpellStep } from './reading/SpellStep';
import { playCues, playWellDone, popStepId, type PlayGame } from '../../lib/playGame';
import { BlendStep } from './reading/BlendStep';
import { FindStep } from './reading/FindStep';
import { ModelStep } from './reading/ModelStep';
import { ReadingWelcomeStep } from './reading/ReadingWelcomeStep';
import type { LessonAttempt, StepResult } from '../../types';
import { HearStep } from './HearStep';
import { IdentifyStep } from './IdentifyStep';
import { MeetStep } from './MeetStep';
import { PlayStep } from './PlayStep';
import { StepFrame } from './StepFrame';
import { TraceStep } from './TraceStep';
import { WelcomeStep } from './WelcomeStep';
import { WordStep } from './WordStep';
import type { StepOutput } from './types';

const LETTER_STEPS = [
  { id: 'welcome', C: WelcomeStep },
  { id: 'meet', C: MeetStep },
  { id: 'hear', C: HearStep },
  { id: 'identify', C: IdentifyStep },
  { id: 'trace', C: TraceStep },
  { id: 'word', C: WordStep },
  { id: 'play', C: PlayStep },
] as const;

const READING_STEPS = { welcome: ReadingWelcomeStep, model: ModelStep, blend: BlendStep, find: FindStep } as const;

interface PlayerStep {
  id: string;
  render: (onDone: (r: StepOutput) => void) => React.ReactNode;
}

/** The steps of a lesson, with their content bound in. */
function stepsFor(lesson: Lesson | PlayGame): { steps: PlayerStep[]; celebrate: Cue } {
  if (lesson.kind === 'play') {
    const cues = playCues();
    return {
      steps: [
        {
          id: 'welcome',
          render: (d) => (
            <StepFrame>
              <PromptBubble cue={cues.welcome} />
              <div className="text-8xl" aria-hidden="true">
                🦉🎈
              </div>
              <Button size="lg" onClick={() => d({ items: 0, errors: 0, hints: 0 })}>
                Let's play ▶
              </Button>
            </StepFrame>
          ),
        },
        ...lesson.letters.map((l) => {
          const c = lessonCues(l);
          return { id: popStepId(l), render: (d: (r: StepOutput) => void) => <PlayStep lesson={l} cues={c} onDone={d} /> };
        }),
      ],
      celebrate: cues.celebrate,
    };
  }
  if (lesson.kind === 'letter') {
    const cues = lessonCues(lesson);
    return {
      steps: LETTER_STEPS.map(({ id, C }) => ({ id, render: (d) => <C lesson={lesson} cues={cues} onDone={d} /> })),
      celebrate: cues.celebrate,
    };
  }
  if (lesson.kind === 'writing') {
    const cues = writingCues();
    return {
      steps: lesson.steps.map((id) => ({
        id,
        render: (d) =>
          id === 'spell' ? (
            <SpellStep lesson={lesson} cues={cues} onDone={d} />
          ) : id === 'model' ? (
            <ModelStep lesson={lesson} cues={cues} onDone={d} />
          ) : (
            <ReadingWelcomeStep lesson={lesson} cues={cues} onDone={d} />
          ),
      })),
      celebrate: cues.celebrate,
    };
  }
  const cues = readingCues();
  return {
    steps: lesson.steps.map((id) => {
      const C = READING_STEPS[id as keyof typeof READING_STEPS];
      return { id, render: (d) => <C lesson={lesson} cues={cues} onDone={d} /> };
    }),
    celebrate: cues.celebrate,
  };
}

interface LessonPlayerProps {
  lesson: Lesson | PlayGame;
  childId: string;
  onExit: () => void;
  onFinish: (attempt: LessonAttempt) => void;
}

/** Runs a lesson's steps in order, then offers to save the result. */
export const LessonPlayer: React.FC<LessonPlayerProps> = ({ lesson, childId, onExit, onFinish }) => {
  const { steps: STEPS, celebrate } = useMemo(() => stepsFor(lesson), [lesson]);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<StepResult[]>([]);
  const [confirmExit, setConfirmExit] = useState(false);
  const startedAt = useRef(new Date().toISOString());
  const finished = idx >= STEPS.length;
  const outcome = lessonOutcome(lesson.id, results);

  const complete = (r: StepOutput) => {
    setResults((prev) => [...prev, { stepId: STEPS[idx].id, ...r }]);
    setIdx(idx + 1);
  };

  const save = () =>
    onFinish({
      id: crypto.randomUUID(),
      lessonId: lesson.id,
      childId,
      startedAt: startedAt.current,
      finishedAt: new Date().toISOString(),
      steps: results,
      outcome,
    });

  const progress = (Math.min(idx, STEPS.length) / STEPS.length) * 100;

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-[640px] items-center gap-3.5 px-[18px] py-3.5">
        <button
          type="button"
          onClick={() => setConfirmExit(true)}
          aria-label="Stop for now"
          className="h-[52px] w-[52px] flex-none rounded-full bg-white text-xl shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400"
        >
          ✕
        </button>
        <div
          className="h-4 flex-1 overflow-hidden rounded-full bg-white"
          role="progressbar"
          aria-label="Lesson progress"
          aria-valuemin={0}
          aria-valuemax={STEPS.length}
          aria-valuenow={Math.min(idx, STEPS.length)}
        >
          <span className="block h-full rounded-full bg-success-500 transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </header>

      {!finished &&
        (() => {
          const { id, render } = STEPS[idx];
          return <React.Fragment key={id}>{render(complete)}</React.Fragment>;
        })()}

      {finished && (
        <StepFrame>
          <PromptBubble cue={celebrate} />
          <div className="animate-pop text-6xl motion-reduce:animate-none" role="img" aria-label="Three stars for finishing the lesson">
            ⭐⭐⭐
          </div>
          <p className="text-xl">{lesson.kind === 'letter'
              ? wellDoneText(lesson, outcome)
              : lesson.kind === 'reading'
                ? readingWellDone(outcome)
                : lesson.kind === 'writing'
                  ? writingWellDone(outcome)
                  : playWellDone(outcome)}</p>
          <Button size="lg" onClick={save}>
            Save and go home
          </Button>
        </StepFrame>
      )}

      {confirmExit && (
        <ConfirmDialog
          title="Take a break?"
          message="Your progress for this lesson will not be saved yet."
          confirmLabel="Stop for now"
          cancelLabel="Keep going"
          onConfirm={onExit}
          onCancel={() => setConfirmExit(false)}
        />
      )}
    </div>
  );
};
