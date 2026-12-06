import { useNavigate } from 'react-router-dom';
import { AvatarBadge } from '../../components/common/AvatarBadge';
import { useLessonProgress } from '../../hooks/learner/useLessonProgress';
import { nextLessonTitle } from '../../lib/lessonProgress';
import { lessonBadge } from '../../lib/lessons';
import { wellDoneText } from '../../lib/letters';
import { readingWellDone } from '../../lib/reading';
import { writingWellDone } from '../../lib/writing';
import { useLearnerStore } from '../../stores/learnerStore';

export default function HomePage() {
  const navigate = useNavigate();
  const child = useLearnerStore((s) => s.child)!;
  const { progress, next, nextReading, nextWriting, playGame } = useLessonProgress();
  const title = nextLessonTitle(next);
  const shown = progress.find((p) => p.lesson.id === next.lesson.id)!;
  // Under the card: how the suggested lesson went last time. Nothing for a new lesson.
  const outcome = shown.developingSkills.length > 0 ? 'developing' : 'secure';
  const note =
    next.kind === 'start'
      ? null
      : next.lesson.kind === 'letter'
        ? wellDoneText(next.lesson, outcome)
        : next.lesson.kind === 'reading'
          ? readingWellDone(outcome)
          : writingWellDone(outcome);
  const tiles = [
    { icon: '🧩', label: 'Learn', to: '/journey', note: null },
    {
      icon: '📖',
      label: 'Read',
      to: nextReading ? `/lesson/${nextReading.lesson.id}` : null,
      note: 'Learn the letters first',
    },
    {
      icon: '✏️',
      label: 'Write',
      to: nextWriting ? `/lesson/${nextWriting.lesson.id}` : null,
      note: 'Learn to read words first',
    },
    { icon: '🎈', label: 'Play', to: playGame ? `/lesson/${playGame.id}` : null, note: 'Learn a letter first' },
  ];
  return (
    <>
      <header className="flex items-center gap-3.5">
        <AvatarBadge emoji={child.avatar} />
        <h1 className="m-0 text-3xl font-bold text-accent-600">Hi {child.nickname}!</h1>
      </header>
      <button
        type="button"
        onClick={() => navigate(`/lesson/${next.lesson.id}`)}
        className="flex min-h-[110px] w-full items-center gap-4 rounded-card bg-primary-600 p-5 text-left text-white shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400"
      >
        <span className="rounded-[20px] bg-white px-4 py-1.5 text-5xl font-bold text-primary-600" aria-hidden="true">
          {lessonBadge(next.lesson)}
        </span>
        <span className="flex flex-col">
          <strong className="text-xl">{title}</strong>
          <small className="opacity-90">About 5 minutes</small>
        </span>
        <span className="ml-auto text-3xl text-sun-400" aria-hidden="true">
          ▶
        </span>
      </button>
      {note && <p className="text-sm text-ink-soft">{note}</p>}
      <div className="grid grid-cols-2 gap-3.5">
        {tiles.map((t) => (
          <button
            key={t.label}
            type="button"
            disabled={!t.to}
            aria-label={t.to ? t.label : `${t.label}. ${t.note}.`}
            onClick={() => t.to && navigate(t.to)}
            className={`flex min-h-[120px] flex-col items-center justify-center gap-1 rounded-card text-xl font-bold shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
              t.to ? 'bg-teal-600 text-white' : 'bg-white text-ink opacity-60'
            }`}
          >
            <span className="text-4xl" aria-hidden="true">
              {t.icon}
            </span>
            {t.label}
            {!t.to && <small className="text-xs font-normal">{t.note}</small>}
          </button>
        ))}
      </div>
    </>
  );
}
