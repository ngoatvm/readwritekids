import React, { useEffect, useRef } from 'react';
import { say, stop, type Cue } from '../../lib/audio';

/** Mascot speech bubble: shows the caption and speaks the cue when it first appears or changes. */
export const PromptBubble: React.FC<{ cue: Cue }> = ({ cue }) => {
  // Speak when the cue id changes, not when an inline cue object is re-created.
  const cueRef = useRef(cue);
  cueRef.current = cue;
  useEffect(() => {
    void say(cueRef.current);
    return () => stop();
  }, [cue.id]);

  return (
    <div className="flex w-full items-center gap-2.5">
      <span className="text-5xl" aria-hidden="true">
        🦉
      </span>
      <p className="m-0 flex-1 rounded-[20px] bg-white p-3.5 text-left text-lg shadow-card" aria-live="polite">
        {cue.text}
      </p>
      <button
        type="button"
        onClick={() => void say(cue)}
        aria-label="Hear it again"
        className="h-[52px] w-[52px] flex-none rounded-full bg-white text-2xl shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400"
      >
        🔊
      </button>
    </div>
  );
};
