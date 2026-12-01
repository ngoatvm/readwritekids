import { dueForReview, needsPractice, type DashboardData, type DashboardSkill } from './dashboard';

/** A plain-language next step for the caregiver, with the reason. Rule-based and explainable. */
export interface Recommendation {
  title: string;
  reason: string;
  /** True when the Letter A lesson is the thing to do next. */
  canStartLesson: boolean;
}

const list = (skills: DashboardSkill[]) =>
  skills
    .slice(0, 3)
    .map((s) => s.title.toLowerCase())
    .join(', ');

/**
 * Only Letter A exists today. When more lessons arrive, this picks the next unfinished one.
 * Rules, in order: no lessons yet, skills due for spaced review, skills still developing, going well.
 */
export function recommendNext(d: DashboardData): Recommendation {
  if (d.attemptCount === 0) {
    return {
      title: 'Start Letter A',
      reason: 'A short first lesson: meet the letter, hear its sound, and learn to write it.',
      canStartLesson: true,
    };
  }
  const due = dueForReview(d);
  if (due.length > 0) {
    return {
      title: 'Practise Letter A again',
      reason: `Time for a quick review so it sticks: ${list(due)}.`,
      canStartLesson: true,
    };
  }
  const practise = needsPractice(d);
  if (practise.length > 0) {
    return {
      title: 'Repeat Letter A with a little help',
      reason: `More practice will help with: ${list(practise)}.`,
      canStartLesson: true,
    };
  }
  return {
    title: 'Letter A is going well',
    reason: 'No practice needed right now. More letters are coming soon.',
    canStartLesson: false,
  };
}

/** Offline things to try at home. Practical and short, tied to what needs practice. */
export function homePracticeTips(d: DashboardData): string[] {
  const strands = new Set(needsPractice(d).map((s) => s.strand));
  const first = d.attemptCount === 0;
  const tips: string[] = [];
  if (strands.has('alphabet-knowledge') || first) {
    tips.push('Look for the letter on signs, packaging and books. Point to it and say its name together.');
  }
  if (strands.has('letter-sounds') || first) {
    tips.push('Play "I spy" with the letter\'s sound: "I spy something that starts with a, a, a."');
  }
  if (strands.has('handwriting') || first) {
    tips.push("Write the letter big with a finger in sand, flour or on your child's back. Start at the top.");
  }
  tips.push('Read a picture book together for ten minutes and talk about the pictures.');
  return tips;
}
