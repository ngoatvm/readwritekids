import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { LessonPlayer } from '../../components/lessons/LessonPlayer';
import { useLessonProgress } from '../../hooks/learner/useLessonProgress';
import { PLAY_GAME_ID } from '../../lib/playGame';
import { useLearnerStore } from '../../stores/learnerStore';

/**
 * `/lesson/:lessonId`. Unknown or still-locked lessons go back Home. The lesson is fixed when
 * the page opens, so a sync during the lesson cannot change it (for example the game's letters).
 */
export default function LessonPage() {
  const navigate = useNavigate();
  const { lessonId } = useParams();
  const child = useLearnerStore((s) => s.child)!;
  const recordAttempt = useLearnerStore((s) => s.recordAttempt);
  const { progress, playGame } = useLessonProgress();
  const resolve = () => {
    if (lessonId === PLAY_GAME_ID) return playGame;
    const entry = progress.find((p) => p.lesson.id === lessonId);
    return entry && entry.status !== 'locked' ? entry.lesson : null;
  };
  const [opened, setOpened] = useState(() => ({ id: lessonId, lesson: resolve() }));
  if (opened.id !== lessonId) setOpened({ id: lessonId, lesson: resolve() });
  const lesson = opened.lesson;
  if (!lesson) return <Navigate to="/" replace />;
  return (
    <LessonPlayer
      key={lesson.id}
      lesson={lesson}
      childId={child.id}
      onExit={() => navigate('/')}
      onFinish={(attempt) => {
        recordAttempt(attempt);
        navigate('/');
      }}
    />
  );
}
