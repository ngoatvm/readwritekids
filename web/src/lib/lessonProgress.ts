import { ALL_LESSONS, capitalise, lessonName, skillIdsOf, type Lesson } from './lessons';
import type { SkillLevel } from '../types';

/**
 * Where a child stands on each lesson, and which lesson to do next. Built only from skill
 * states, so it works the same on the child's device and in the grown-ups area (server data).
 *
 * KEEP IN SYNC with flutter_app/lib/features/lessons/application/lesson_progress.dart.
 *
 * Rules (draft, pending literacy specialist review):
 * - Lessons follow the teaching order (letters, then reading). A lesson unlocks once the one
 *   before it has been practised at least once.
 * - Next lesson, in order: the first lesson due for review; else the first unlocked lesson not
 *   started yet; else the first lesson that needs more practice; else the last lesson.
 */
export type LessonStatus = 'locked' | 'new' | 'due' | 'practise' | 'goingWell';

export interface SkillView {
  level: SkillLevel;
  due: boolean;
}

export interface LessonProgress {
  lesson: Lesson;
  status: LessonStatus;
  /** Skill ids of this lesson that are due for review, and that need more practice. */
  dueSkills: string[];
  developingSkills: string[];
}

export type NextKind = 'start' | 'practise' | 'repeat' | 'visit';

export interface NextLesson {
  lesson: Lesson;
  kind: NextKind;
  /** True when it is the very first lesson. */
  first: boolean;
}

export const isStarted = (p: LessonProgress) => p.status !== 'locked' && p.status !== 'new';

export function lessonProgress(skills: Record<string, SkillView>): LessonProgress[] {
  const out: LessonProgress[] = [];
  let previousStarted = true;
  for (const lesson of ALL_LESSONS) {
    const known = skillIdsOf(lesson).filter((id) => skills[id]);
    const dueSkills = known.filter((id) => skills[id].due);
    const developingSkills = known.filter((id) => skills[id].level === 'developing');
    const started = known.length > 0;
    const status: LessonStatus = !started
      ? previousStarted
        ? 'new'
        : 'locked'
      : dueSkills.length > 0
        ? 'due'
        : developingSkills.length > 0
          ? 'practise'
          : 'goingWell';
    out.push({ lesson, status, dueSkills, developingSkills });
    previousStarted = started;
  }
  return out;
}

export function nextLesson(progress: LessonProgress[]): NextLesson {
  const pick = (kind: NextKind, p: LessonProgress | undefined): NextLesson | null =>
    p ? { lesson: p.lesson, kind, first: p.lesson.id === ALL_LESSONS[0].id } : null;
  return (
    pick('practise', progress.find((p) => p.status === 'due')) ??
    pick('start', progress.find((p) => p.status === 'new')) ??
    pick('repeat', progress.find((p) => p.status === 'practise')) ??
    pick('visit', [...progress].reverse().find((p) => p.status !== 'locked'))!
  );
}

/** The Home card title. */
export function nextLessonTitle(n: NextLesson): string {
  const name = lessonName(n.lesson);
  if (n.kind === 'start') return `Start ${name}`;
  if (n.kind === 'practise') return `Practise ${name}`;
  return n.lesson.kind === 'letter' ? `Visit ${name} again` : `${capitalise(name)} again`;
}

/** Local skill states as the view these rules need. */
export function skillViews(
  skills: Record<string, { level: SkillLevel; nextReview: string }>,
  now = new Date(),
): Record<string, SkillView> {
  return Object.fromEntries(
    Object.entries(skills).map(([id, s]) => [id, { level: s.level, due: new Date(s.nextReview) <= now }]),
  );
}
