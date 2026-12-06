import { useLessonProgress } from '../../hooks/learner/useLessonProgress';
import { isStarted } from '../../lib/lessonProgress';

/**
 * Stickers for effort and finishing: one per letter practised, a tracing star, a reading star
 * and a spelling star. Nothing is ever taken away.
 */
export default function RewardsPage() {
  const { progress } = useLessonProgress();
  const letters = progress.filter((p) => p.lesson.kind === 'letter');
  const stickers = [
    ...letters.map((p) => ({
      id: p.lesson.id,
      icon: '🌟',
      label: `Letter ${p.lesson.kind === 'letter' ? p.lesson.upper : ''} explorer`,
      got: isStarted(p),
    })),
    { id: 'trace', icon: '✏️', label: 'Tracing star', got: letters.some(isStarted) },
    {
      id: 'read',
      icon: '📖',
      label: 'Word reader',
      got: progress.some((p) => p.lesson.kind === 'reading' && isStarted(p)),
    },
    {
      id: 'write',
      icon: '🖍️',
      label: 'Word speller',
      got: progress.some((p) => p.lesson.kind === 'writing' && isStarted(p)),
    },
  ];
  return (
    <>
      <h1 className="m-0 text-3xl font-bold text-accent-600">My stickers</h1>
      <div className="grid grid-cols-2 gap-3.5">
        {stickers.map((b) => (
          <div
            key={b.id}
            className={`flex flex-col items-center gap-1.5 rounded-card bg-white p-[18px] text-center shadow-card ${b.got ? '' : 'opacity-60'}`}
          >
            <span className="text-5xl" aria-hidden="true">
              {b.got ? b.icon : '❔'}
            </span>
            <small>{b.got ? b.label : 'Keep learning to earn me'}</small>
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-soft">Stickers are for effort and finishing. Nothing is ever taken away.</p>
    </>
  );
}
