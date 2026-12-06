import { LETTER_LESSONS, LETTER_SET_1, LETTER_SET_2, skillsOf, type LetterLesson } from './letters';
import { READING_LESSONS, type ReadingLesson } from './reading';
import { WRITING_LESSONS, type WritingLesson } from './writing';

/**
 * Every lesson in teaching order: the letters, then reading, then writing. Each lesson unlocks
 * once the one before it has been practised (lib/lessonProgress). The letter pop game
 * (lib/playGame) is a review game outside this order.
 *
 * KEEP IN SYNC with flutter_app/lib/features/lessons/data/lessons.dart.
 */
export type Lesson = LetterLesson | ReadingLesson | WritingLesson;

const byId = <T extends { id: string }>(list: T[], id: string) => list.find((l) => l.id === id)!;

/** Teaching order: set 1 letters, first reading and spelling, then set 2 letters and its words. */
export const ALL_LESSONS: Lesson[] = [
  ...LETTER_SET_1,
  byId(READING_LESSONS, 'read-vc'),
  byId(READING_LESSONS, 'read-cvc-1'),
  byId(WRITING_LESSONS, 'write-cvc-1'),
  ...LETTER_SET_2,
  byId(READING_LESSONS, 'read-cvc-2'),
  byId(WRITING_LESSONS, 'write-cvc-2'),
];

export const lessonById = (id: string | undefined): Lesson | undefined => ALL_LESSONS.find((l) => l.id === id);

/** Skills a lesson gives evidence for, matching the backend curriculum. */
export function skillIdsOf(l: Lesson): string[] {
  return l.kind === 'letter' ? Object.values(skillsOf(l)) : [l.skill];
}

/** Which step gives evidence for which skill. Listening-only steps give none. Same as the backend. */
export function stepEvidence(lessonId: string): Record<string, string[]> {
  if (lessonId === 'play-letters') {
    return Object.fromEntries(LETTER_LESSONS.map((x) => [`pop-${x.lower}`, [skillsOf(x).recognition]]));
  }
  const l = lessonById(lessonId);
  if (!l) return {};
  if (l.kind === 'reading') {
    return Object.fromEntries(l.steps.filter((s) => s === 'blend' || s === 'find').map((s) => [s, [l.skill]]));
  }
  if (l.kind === 'writing') return { spell: [l.skill] };
  const s = skillsOf(l);
  return { identify: [s.recognition], play: [s.recognition], word: [s.sound], trace: [s.formation] };
}

/** "Letter S", "reading two-sound words" or "spelling three-sound words", for use in sentences. */
export const lessonName = (l: Lesson) => (l.kind === 'letter' ? `Letter ${l.upper}` : l.name);

/** Short text for the Journey node and Home card: "Ss", "sat" or a pencil. */
export const lessonBadge = (l: Lesson) => (l.kind === 'letter' ? `${l.upper}${l.lower}` : l.badge);

export const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
