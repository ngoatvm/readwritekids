import { useMemo } from 'react';
import { lessonProgress, nextLesson, skillViews } from '../../lib/lessonProgress';
import { useLearnerStore } from '../../stores/learnerStore';

/** Progress on every lesson for the active child, the lesson to do next, and the next reading lesson. */
export function useLessonProgress() {
  const skills = useLearnerStore((s) => s.skills);
  return useMemo(() => {
    const progress = lessonProgress(skillViews(skills));
    const reading = progress.filter((p) => p.lesson.kind === 'reading');
    const readingOpen = reading.some((p) => p.status !== 'locked');
    return { progress, next: nextLesson(progress), nextReading: readingOpen ? nextLesson(reading) : null };
  }, [skills]);
}
