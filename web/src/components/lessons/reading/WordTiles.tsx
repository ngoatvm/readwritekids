import React from 'react';

/** A word shown as one tile per letter, so each sound can be seen (and tapped). */
export const WordTiles: React.FC<{
  word: string;
  lit?: number[];
  onTapLetter?: (i: number) => void;
}> = ({ word, lit = [], onTapLetter }) => (
  <div className="flex gap-2.5" role="group" aria-label={`The word ${word}`}>
    {word.split('').map((ch, i) => {
      const cls = `grid h-[84px] w-[72px] place-items-center rounded-2xl border-4 text-5xl font-bold shadow-card ${
        lit.includes(i) ? 'border-success-500 bg-success-50 text-accent-600' : 'border-primary-600 bg-white text-accent-600'
      }`;
      return onTapLetter ? (
        <button
          key={i}
          type="button"
          aria-label={`Sound ${ch}`}
          onClick={() => onTapLetter(i)}
          className={`${cls} focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400`}
        >
          {ch}
        </button>
      ) : (
        <span key={i} className={cls} aria-hidden="true">
          {ch}
        </span>
      );
    })}
  </div>
);
