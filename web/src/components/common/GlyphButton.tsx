import React from 'react';

type GlyphSize = 'sm' | 'md' | 'lg' | 'xl' | 'word';

const sizeClasses: Record<GlyphSize, string> = {
  sm: 'h-[76px] w-[76px] text-4xl',
  md: 'h-[104px] w-[104px] text-6xl',
  lg: 'h-[150px] w-[150px] text-8xl',
  xl: 'h-[190px] w-[190px] text-7xl',
  /** A short written word (up to three letters). */
  word: 'h-[104px] w-[132px] text-5xl',
};

interface GlyphButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: GlyphSize;
  /** Pulses to draw attention (used for hints). */
  glow?: boolean;
  /** Marks a right answer. */
  correct?: boolean;
  shake?: boolean;
}

/** Big tappable card holding a letter, picture or emoji. */
export const GlyphButton: React.FC<GlyphButtonProps> = ({
  size = 'md',
  glow = false,
  correct = false,
  shake = false,
  className = '',
  children,
  ...rest
}) => (
  <button
    type="button"
    className={`flex flex-col items-center justify-center gap-2 rounded-card border-4 font-bold shadow-card
      focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400
      ${sizeClasses[size]}
      ${correct ? 'border-success-500 bg-success-50 text-accent-600' : glow ? 'border-sun-400 bg-white text-accent-600' : 'border-primary-600 bg-white text-accent-600'}
      ${glow ? 'animate-glow motion-reduce:animate-none' : ''}
      ${shake ? 'animate-shake motion-reduce:animate-none' : ''}
      ${className}`}
    {...rest}
  >
    {children}
  </button>
);
