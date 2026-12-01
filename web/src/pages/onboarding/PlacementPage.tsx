import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { friendlyError } from '../../lib/apiError';
import { Button } from '../../components/common/Button';
import { GlyphButton } from '../../components/common/GlyphButton';
import { PromptBubble } from '../../components/common/PromptBubble';
import { useLearnerStore } from '../../stores/learnerStore';
import { useOnboardingStore } from '../../stores/onboardingStore';

const QUESTIONS = [
  { target: 'A', opts: ['M', 'A', 'S'] },
  { target: 'M', opts: ['S', 'A', 'M'] },
  { target: 'S', opts: ['S', 'M', 'A'] },
];

/**
 * Short, low-pressure placement. "I'm not sure" is always a fine answer.
 * When it finishes the child profile is saved and the guard sends the app Home.
 */
export default function PlacementPage() {
  const draft = useOnboardingStore((s) => s.draft);
  const setDraft = useOnboardingStore((s) => s.setDraft);
  const setAdding = useOnboardingStore((s) => s.setAdding);
  const createChild = useLearnerStore((s) => s.createChild);
  const [i, setI] = useState(0);
  const [known, setKnown] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The child details come from the previous step.
  if (!draft) return <Navigate to="/child-setup" replace />;

  const q = QUESTIONS[i];
  const next = async (correct: boolean) => {
    if (saving) return;
    const k = known + (correct ? 1 : 0);
    if (i + 1 >= QUESTIONS.length) {
      setSaving(true);
      setError(null);
      try {
        await createChild(draft, k);
        setDraft(null); // the session guard moves on once the child exists
        setAdding(false);
      } catch (e) {
        setError(friendlyError(e));
        setSaving(false);
      }
    } else {
      setKnown(k);
      setI(i + 1);
    }
  };

  return (
    <main className="mx-auto flex max-w-[640px] flex-col items-center gap-4 px-[18px] py-5 text-center">
      <PromptBubble cue={{ id: `pl${i}`, text: `Can you find the letter ${q.target}?` }} />
      <div className="flex flex-wrap justify-center gap-3.5" role="group" aria-label="Letters">
        {q.opts.map((o) => (
          <GlyphButton key={o} aria-label={`Letter ${o}`} onClick={() => void next(o === q.target)}>
            {o}
          </GlyphButton>
        ))}
      </div>
      <Button variant="secondary" disabled={saving} onClick={() => void next(false)}>
        I'm not sure
      </Button>
      {saving && <p role="status" className="m-0 text-ink-soft">Saving…</p>}
      {error && <p role="alert" className="m-0 text-danger-600">{error}</p>}
      <p className="text-sm text-ink-soft">
        Question {i + 1} of {QUESTIONS.length}. There are no wrong answers here.
      </p>
    </main>
  );
}
