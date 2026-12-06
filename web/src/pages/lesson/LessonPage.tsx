import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { LessonPlayer } from '../../components/lessons/LessonPlayer';
import { useLessonProgress } from '../../hooks/learner/useLessonProgress';
import { useLearnerStore } from '../../stores/learnerStore';

/** `/lesson/:lessonId`. Unknown or still-locked lessons go back Home. */
export default function LessonPage() {
  const navigate = useNavigate();
  const { lessonId } = useParams();
  const child = useLearnerStore((s) => s.child)!;
  const recordAttempt = useLearnerStore((s) => s.recordAttempt);
  const { progress } = useLessonProgress();
  const entry = progress.find((p) => p.lesson.id === lessonId);
  if (!entry || entry.status === 'locked') return <Navigate to="/" replace />;
  return (
    <LessonPlayer
      key={entry.lesson.id}
      lesson={entry.lesson}
      childId={child.id}
      onExit={() => navigate('/')}
      onFinish={(attempt) => {
        recordAttempt(attempt);
        navigate('/');
      }}
    />
  );
}
