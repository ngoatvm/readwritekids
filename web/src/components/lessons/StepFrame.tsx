import React from 'react';

/** Standard centred layout for a lesson step. */
export const StepFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <section className="mx-auto flex max-w-[640px] flex-col items-center gap-4 px-[18px] pb-10 pt-5 text-center">
    {children}
  </section>
);
