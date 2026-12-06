import { needsPractice, type DashboardData, type DashboardSkill } from './dashboard';
import { lessonProgress, nextLesson, type SkillView } from './lessonProgress';
import { lessonName } from './lessons';

/**
 * A plain-language next step for the caregiver, with the reason. Rule-based and explainable,
 * and the same rule the child's Home screen uses (lib/lessonProgress).
 *
 * KEEP IN SYNC with flutter_app/lib/features/parent/application/recommendation.dart.
 */
export interface Recommendation {
  title: string;
  reason: string;
  /** The lesson to start, or null when nothing needs doing right now. */
  lessonId: string | null;
}

const list = (skills: DashboardSkill[]) =>
  skills
    .slice(0, 3)
    .map((s) => s.title.toLowerCase())
    .join(', ');

function views(d: DashboardData): Record<string, SkillView> {
  return Object.fromEntries(d.skills.map((s) => [s.skillId, { level: s.level, due: s.reviewDue }]));
}

const START_REASON = {
  first: 'A short first lesson: meet the letter, hear its sound, and learn to write it.',
  letter: 'The next letter. A short lesson: meet the letter, hear its sound, and learn to write it.',
  reading: 'The next step: putting letter sounds together to read short words, using only letters already learned.',
  writing: 'The next step: hearing the sounds in a short word and choosing a letter for each one (spelling).',
};

export function recommendNext(d: DashboardData): Recommendation {
  const progress = lessonProgress(views(d));
  const n = nextLesson(progress);
  const p = progress.find((x) => x.lesson.id === n.lesson.id)!;
  const name = lessonName(n.lesson);
  const of = (ids: string[]) => d.skills.filter((s) => ids.includes(s.skillId));
  switch (n.kind) {
    case 'practise':
      return {
        title: `Practise ${name} again`,
        reason: `Time for a quick review so it sticks: ${list(of(p.dueSkills))}.`,
        lessonId: n.lesson.id,
      };
    case 'start':
      return {
        title: `Start ${name}`,
        reason: n.first ? START_REASON.first : START_REASON[n.lesson.kind],
        lessonId: n.lesson.id,
      };
    case 'repeat':
      return {
        title: `Repeat ${name} with a little help`,
        reason: `More practice will help with: ${list(of(p.developingSkills))}.`,
        lessonId: n.lesson.id,
      };
    default:
      return {
        title: 'Everything so far is going well',
        reason: 'No practice needed right now. More lessons are coming soon.',
        lessonId: null,
      };
  }
}

/** Offline things to try at home. Practical and short, tied to what needs practice. */
export function homePracticeTips(d: DashboardData): string[] {
  const strands = new Set(needsPractice(d).map((s) => s.strand));
  const first = d.attemptCount === 0;
  const next = nextLesson(lessonProgress(views(d))).lesson;
  const sound = next.kind === 'letter' ? next.lower : 'a';
  const tips: string[] = [];
  if (strands.has('alphabet-knowledge') || first) {
    tips.push('Look for the letter on signs, packaging and books. Point to it and say its name together.');
  }
  if (strands.has('letter-sounds') || first) {
    tips.push(`Play "I spy" with the letter's sound: "I spy something that starts with ${sound}, ${sound}, ${sound}."`);
  }
  if (strands.has('handwriting') || first) {
    tips.push("Write the letter big with a finger in sand, flour or on your child's back. Start at the top.");
  }
  if (strands.has('blending-decoding') || next.kind === 'reading') {
    tips.push('Say the sounds of a short word slowly, like s-a-t, and ask your child to say the whole word.');
  }
  if (strands.has('spelling') || next.kind === 'writing') {
    tips.push('Say a short word like "pin" and ask your child which sounds they hear, then write the letters together.');
  }
  tips.push('Read a picture book together for ten minutes and talk about the pictures.');
  return tips;
}
