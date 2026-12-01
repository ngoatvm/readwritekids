import { useLetterAStatus } from '../../hooks/learner/useLetterAStatus';

const BADGES = [
  { id: 'a', icon: '🌟', label: 'Letter A explorer' },
  { id: 'trace', icon: '✏️', label: 'Tracing star' },
];

/** Stickers for effort and finishing. Nothing is ever taken away. */
export default function RewardsPage() {
  const { done } = useLetterAStatus();
  return (
    <>
      <h1 className="m-0 text-3xl font-bold text-accent-600">My stickers</h1>
      <div className="grid grid-cols-2 gap-3.5">
        {BADGES.map((b) => (
          <div
            key={b.id}
            className={`flex flex-col items-center gap-1.5 rounded-card bg-white p-[18px] text-center shadow-card ${done ? '' : 'opacity-60'}`}
          >
            <span className="text-5xl" aria-hidden="true">
              {done ? b.icon : '❔'}
            </span>
            <small>{done ? b.label : 'Keep learning to earn me'}</small>
          </div>
        ))}
      </div>
      <p className="text-sm text-ink-soft">Stickers are for effort and finishing. Nothing is ever taken away.</p>
    </>
  );
}
