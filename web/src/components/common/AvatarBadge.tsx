import React from 'react';

/** Round badge showing the child's avatar emoji. */
export const AvatarBadge: React.FC<{ emoji: string }> = ({ emoji }) => (
  <span
    className="grid h-[76px] w-[76px] flex-none place-items-center rounded-full bg-white text-5xl shadow-card"
    aria-hidden="true"
  >
    {emoji}
  </span>
);
