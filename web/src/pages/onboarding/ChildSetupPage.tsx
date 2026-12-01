import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { AGE_BANDS, AVATARS } from '../../lib/avatars';
import { useOnboardingStore } from '../../stores/onboardingStore';
import type { AgeBand } from '../../types';

export default function ChildSetupPage() {
  const navigate = useNavigate();
  const setDraft = useOnboardingStore((s) => s.setDraft);
  const adding = useOnboardingStore((s) => s.adding);
  const setAdding = useOnboardingStore((s) => s.setAdding);
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [ageBand, setAgeBand] = useState<AgeBand>('5-6');

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      {adding && (
        <button
          type="button"
          className="self-start text-primary-600 underline"
          onClick={() => {
            setAdding(false);
            navigate('/grown-ups');
          }}
        >
          Cancel
        </button>
      )}
      <h1 className="m-0 text-3xl font-bold text-accent-600">{adding ? 'Add another child' : 'Who is learning?'}</h1>
      <label htmlFor="nick" className="font-bold">
        Nickname (not the full name)
      </label>
      <input
        id="nick"
        maxLength={20}
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        className="min-h-[56px] w-full rounded-2xl border-[3px] border-primary-200 bg-white px-4 text-lg focus:border-primary-600 focus:outline-none"
      />

      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">Age</legend>
        <div className="flex flex-wrap gap-2.5">
          {AGE_BANDS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={ageBand === a}
              onClick={() => setAgeBand(a)}
              className={`min-h-[52px] rounded-full border-[3px] border-primary-600 px-5 font-bold focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
                ageBand === a ? 'bg-primary-600 text-white' : 'bg-white text-accent-600'
              }`}
            >
              {a} years
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 font-bold">Pick a friend</legend>
        <div className="grid grid-cols-4 gap-2.5">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={avatar === a}
              aria-label={`Avatar ${a}`}
              onClick={() => setAvatar(a)}
              className={`aspect-square rounded-[20px] border-[3px] text-4xl focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
                avatar === a ? 'border-primary-600 bg-sky' : 'border-transparent bg-white'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </fieldset>

      <Button
        className="self-center"
        disabled={nickname.trim().length < 1}
        onClick={() => {
          setDraft({ nickname: nickname.trim(), avatar, ageBand });
          navigate('/placement');
        }}
      >
        Next
      </Button>
    </main>
  );
}
