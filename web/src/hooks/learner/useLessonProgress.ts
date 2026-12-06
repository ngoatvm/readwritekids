import { useMemo } from 'react';
import { lessonProgress, nextLesson, skillViews, type LessonProgress } from '../../lib/lessonProgress';
import { playGameFor } from '../../lib/playGame';
import { useLearnerStore } from '../../stores/learnerStore';

/** The next lesson of one kind, or null while every lesson of that kind is still locked. */
function nextOfKind(progress: LessonProgress[], kind: 'reading' | 'writing') {
  const mine = progress.filter((p) => p.lesson.kind === kind);
  return mine.some((p) => p.status !== 'locked') ? nextLesson(mine) : null;
}

/**
 * Progress on every lesson for the active child, the lesson to do next, the next reading and
 * writing lessons (Read and Write tiles) and the letter pop game (Play tile).
 */
export function useLessonProgress() {
  const skills = useLearnerStore((s) => s.skills);
  return useMemo(() => {
    const progress = lessonProgress(skillViews(skills));
    return {
      progress,
      next: nextLesson(progress),
      nextReading: nextOfKind(progress, 'reading'),
      nextWriting: nextOfKind(progress, 'writing'),
      playGame: playGameFor(progress),
    };
  }, [skills]);
}
