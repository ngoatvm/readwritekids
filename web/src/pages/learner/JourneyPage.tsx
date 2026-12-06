import { useNavigate } from 'react-router-dom';
import { useLessonProgress } from '../../hooks/learner/useLessonProgress';
import { isStarted } from '../../lib/lessonProgress';
import { capitalise, lessonBadge, lessonName } from '../../lib/lessons';

/** Learning path: every lesson in teaching order. A lesson opens once the one before it was practised. */
export default function JourneyPage() {
  const navigate = useNavigate();
  const { progress, next } = useLessonProgress();
  return (
    <>
      <h1 className="m-0 text-3xl font-bold text-accent-600">My journey</h1>
      <ol className="m-0 flex list-none flex-col items-center gap-[22px] p-0">
        {progress.map((p, i) => {
          const locked = p.status === 'locked';
          const started = isStarted(p);
          const current = p.lesson.id === next.lesson.id;
          const name = capitalise(lessonName(p.lesson));
          const before = i > 0 ? lessonName(progress[i - 1].lesson) : '';
          return (
            <li key={p.lesson.id} className={i % 2 === 0 ? '-translate-x-10' : 'translate-x-10'}>
              <button
                type="button"
                disabled={locked}
                onClick={() => navigate(`/lesson/${p.lesson.id}`)}
                aria-label={locked ? `${name}. Locked. Finish ${before} first.` : `${name}. Open lesson.`}
                className={`relative h-24 w-24 rounded-full text-3xl font-bold text-white shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
                  locked ? 'bg-[#c7d0ea]' : started ? 'bg-success-500' : p.lesson.kind === 'reading' ? 'bg-teal-600' : 'bg-primary-600'
                } ${current ? 'outline outline-[6px] outline-sun-400' : ''}`}
              >
                {lessonBadge(p.lesson)}
                {(started || locked) && (
                  <span
                    className={`absolute -bottom-1 -right-1 grid h-[34px] w-[34px] place-items-center rounded-full bg-white ${
                      locked ? 'text-base' : 'text-lg text-success-500'
                    }`}
                    aria-hidden="true"
                  >
                    {locked ? '🔒' : '✓'}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-center text-sm text-ink-soft">
        More letters and words are on the way. The order is pending specialist review.
      </p>
    </>
  );
}
