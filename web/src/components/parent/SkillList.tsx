import React from 'react';
import { levelLabel, type DashboardSkill } from '../../lib/dashboard';

export const SkillList: React.FC<{ skills: DashboardSkill[] }> = ({ skills }) => (
  <ul className="m-0 flex list-none flex-col gap-1 p-0">
    {skills.map((s) => (
      <li key={s.skillId} className="flex justify-between gap-3">
        <span>{s.title}</span>
        <span className="text-ink-soft">{levelLabel[s.level]}</span>
      </li>
    ))}
  </ul>
);
