import { useNavigate } from 'react-router-dom';
import { AvatarBadge } from '../../components/common/AvatarBadge';
import { useLetterAStatus } from '../../hooks/learner/useLetterAStatus';
import { WELL_DONE_NEXT } from '../../lib/letterAContent';
import { useLearnerStore } from '../../stores/learnerStore';

const TILES = [
  { icon: '🧩', label: 'Learn', to: '/journey' },
  { icon: '📖', label: 'Read', to: null },
  { icon: '✏️', label: 'Write', to: null },
  { icon: '🎈', label: 'Play', to: null },
];

export default function HomePage() {
  const navigate = useNavigate();
  const child = useLearnerStore((s) => s.child)!;
  const { done, due, outcome } = useLetterAStatus();
  const title = !done ? 'Start Letter A' : due ? 'Practise Letter A' : 'Visit Letter A again';

  return (
    <>
      <header className="flex items-center gap-3.5">
        <AvatarBadge emoji={child.avatar} />
        <h1 className="m-0 text-3xl font-bold text-accent-600">Hi {child.nickname}!</h1>
      </header>

      <button
        type="button"
        onClick={() => navigate('/lesson')}
        className="flex min-h-[110px] w-full items-center gap-4 rounded-card bg-primary-600 p-5 text-left text-white shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400"
      >
        <span className="rounded-[20px] bg-white px-4 py-1.5 text-5xl font-bold text-primary-600" aria-hidden="true">
          Aa
        </span>
        <span className="flex flex-col">
          <strong className="text-xl">{title}</strong>
          <small className="opacity-90">About 5 minutes</small>
        </span>
        <span className="ml-auto text-3xl text-sun-400" aria-hidden="true">
          ▶
        </span>
      </button>

      {done && outcome && <p className="text-sm text-ink-soft">{WELL_DONE_NEXT[outcome]}</p>}

      <div className="grid grid-cols-2 gap-3.5">
        {TILES.map((t) => (
          <button
            key={t.label}
            type="button"
            disabled={!t.to}
            onClick={() => t.to && navigate(t.to)}
            className={`flex min-h-[120px] flex-col items-center justify-center gap-1 rounded-card text-xl font-bold shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
              t.to ? 'bg-teal-600 text-white' : 'bg-white text-ink opacity-60'
            }`}
          >
            <span className="text-4xl" aria-hidden="true">
              {t.icon}
            </span>
            {t.label}
            {!t.to && <small className="text-xs font-normal">Soon</small>}
          </button>
        ))}
      </div>
    </>
  );
}
