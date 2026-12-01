import { useNavigate } from 'react-router-dom';
import { LessonPlayer } from '../../components/lessons/LessonPlayer';
import { useLearnerStore } from '../../stores/learnerStore';

export default function LessonPage() {
  const navigate = useNavigate();
  const child = useLearnerStore((s) => s.child)!;
  const recordAttempt = useLearnerStore((s) => s.recordAttempt);

  return (
    <LessonPlayer
      childId={child.id}
      onExit={() => navigate('/')}
      onFinish={(attempt) => {
        recordAttempt(attempt);
        navigate('/');
      }}
    />
  );
}
