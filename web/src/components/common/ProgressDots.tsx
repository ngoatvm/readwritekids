import React from 'react';

/** Row of dots showing position in a short sequence. Decorative: hidden from screen readers. */
export const ProgressDots: React.FC<{ total: number; at: number }> = ({ total, at }) => (
  <div className="flex gap-2.5" aria-hidden="true">
    {Array.from({ length: total }, (_, i) => (
      <span
        key={i}
        className={`h-4 w-4 rounded-full ${
          i < at ? 'bg-success-500' : i === at ? 'bg-sun-400 outline outline-2 outline-accent-600' : 'bg-[#c7d0ea]'
        }`}
      />
    ))}
  </div>
);
