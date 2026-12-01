import React from 'react';

/** A titled white card in the grown-ups area. */
export const DashboardSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="flex flex-col gap-2 rounded-card bg-white p-5 shadow-card">
    <h2 className="m-0 text-xl font-bold text-ink">{title}</h2>
    {children}
  </section>
);
