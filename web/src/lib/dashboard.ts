import type { Outcome, SkillLevel } from '../types';

export interface DashboardSkill {
  skillId: string;
  title: string;
  strand: string;
  level: SkillLevel;
  reviewDue: boolean;
}

export interface DashboardAttempt {
  lessonId: string;
  finishedAt: string;
  outcome: Outcome;
}

/** What the grown-ups area shows. `fromServer` is false when built from the copy on this device. */
export interface DashboardData {
  fromServer: boolean;
  attemptCount: number;
  lastActivity: string | null;
  skills: DashboardSkill[];
  recent: DashboardAttempt[];
}

export const goingWell = (d: DashboardData) =>
  d.skills.filter((s) => s.level === 'secure' || s.level === 'consolidating');
export const needsPractice = (d: DashboardData) => d.skills.filter((s) => s.level === 'developing');
export const dueForReview = (d: DashboardData) => d.skills.filter((s) => s.reviewDue);

export const lessonName = (id: string) => (id.startsWith('letter-') ? `Letter ${id.slice(7).toUpperCase()}` : id);

/** Readable title for a skill id when the server's title is not available (offline). */
export function localSkillTitle(id: string): string {
  const [kind, what, letter] = id.split('-');
  if (kind === 'letter' && letter && id.split('-').length === 3) {
    if (what === 'recognition') return `Recognise ${letter.toUpperCase()} and ${letter.toLowerCase()}`;
    if (what === 'sound') return `Say the sound for ${letter.toLowerCase()}`;
    if (what === 'formation') return `Write ${letter.toUpperCase()} and ${letter.toLowerCase()}`;
  }
  return id.replace(/-/g, ' ');
}

export function localSkillStrand(id: string): string {
  if (id.startsWith('letter-recognition')) return 'alphabet-knowledge';
  if (id.startsWith('letter-sound')) return 'letter-sounds';
  if (id.startsWith('letter-formation')) return 'handwriting';
  return 'unknown';
}

export const levelLabel: Record<SkillLevel, string> = {
  secure: 'Strong',
  consolidating: 'Getting there',
  developing: 'Practising',
  newSkill: 'New',
};
