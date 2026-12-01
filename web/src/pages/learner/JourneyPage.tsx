import { useNavigate } from 'react-router-dom';
import { useLetterAStatus } from '../../hooks/learner/useLetterAStatus';

const UPCOMING = ['Ss', 'Tt', 'Ii', 'Pp', 'Nn'];

/** Learning path. Only Letter A exists in Milestone 1; the rest are locked. */
export default function JourneyPage() {
  const navigate = useNavigate();
  const { done } = useLetterAStatus();

  return (
    <>
      <h1 className="m-0 text-3xl font-bold text-accent-600">My journey</h1>
      <ol className="m-0 flex list-none flex-col items-center gap-[22px] p-0">
        <li className="-translate-x-10">
          <button
            type="button"
            onClick={() => navigate('/lesson')}
            aria-label="Letter A. Open lesson."
            className={`relative h-24 w-24 rounded-full text-3xl font-bold text-white shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
              done ? 'bg-success-500' : 'bg-primary-600 outline outline-[6px] outline-sun-400'
            }`}
          >
            Aa
            {done && (
              <span className="absolute -bottom-1 -right-1 grid h-[34px] w-[34px] place-items-center rounded-full bg-white text-lg text-success-500" aria-hidden="true">
                ✓
              </span>
            )}
          </button>
        </li>
        {UPCOMING.map((l, i) => (
          <li key={l} className={i % 2 === 0 ? 'translate-x-10' : '-translate-x-10'}>
            <button
              type="button"
              disabled
              aria-label={`Letter ${l[0]}. Coming soon.`}
              className="relative h-24 w-24 rounded-full bg-[#c7d0ea] text-3xl font-bold text-white shadow-card"
            >
              {l}
              <span className="absolute -bottom-1 -right-1 grid h-[34px] w-[34px] place-items-center rounded-full bg-white text-base" aria-hidden="true">
                🔒
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="text-center text-sm text-ink-soft">
        More letters are on the way. Letter order is pending specialist review.
      </p>
    </>
  );
}
