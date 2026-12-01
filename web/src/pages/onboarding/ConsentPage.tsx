import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { FormError } from '../../components/common/FormError';
import { friendlyError } from '../../lib/apiError';
import { BUNDLED_NOTICE_VERSION, NOTICE_BULLETS } from '../../lib/consentNotice';
import { useLearnerStore } from '../../stores/learnerStore';

/**
 * Caregiver consent. The version accepted comes from the server, and only when this app displays
 * that exact version of the notice. Draft wording: needs legal review (POPIA).
 */
export default function ConsentPage() {
  const navigate = useNavigate();
  const loadConsentStatus = useLearnerStore((s) => s.loadConsentStatus);
  const acceptConsent = useLearnerStore((s) => s.acceptConsent);
  const [isCaregiver, setIsCaregiver] = useState(false);
  const [consent, setConsent] = useState(false);
  const [serverVersion, setServerVersion] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setServerVersion((await loadConsentStatus()).currentVersion);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const outdated = serverVersion !== null && serverVersion !== BUNDLED_NOTICE_VERSION;
  const ready = serverVersion !== null && !outdated;

  const next = async () => {
    setBusy(true);
    setError(null);
    try {
      await acceptConsent(BUNDLED_NOTICE_VERSION);
      navigate('/child-setup');
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <h1 className="m-0 text-3xl font-bold text-accent-600">For grown-ups</h1>
      <p className="m-0">
        ReadWrite Kids collects as little as possible: a nickname, an avatar, an age band and learning progress.
      </p>
      <ul className="m-0 list-disc rounded-card bg-white p-5 pl-8 shadow-card">
        {NOTICE_BULLETS.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>

      {loading && (
        <p role="status" className="m-0 text-ink-soft">
          Loading…
        </p>
      )}
      {outdated && <FormError message="This version of the app needs an update before it can ask for consent." />}
      {!loading && serverVersion === null && (
        <>
          <FormError message={error} />
          <Button variant="secondary" className="self-center" onClick={() => void load()}>
            Try again
          </Button>
        </>
      )}

      {ready && (
        <>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5 h-7 w-7 flex-none" checked={isCaregiver} onChange={(e) => setIsCaregiver(e.target.checked)} />
            I am the parent or legal caregiver of the child who will use this app.
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5 h-7 w-7 flex-none" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I consent to the data described above being stored for my child.
          </label>
          <FormError message={error} />
          <Button className="self-center" disabled={!(isCaregiver && consent) || busy} onClick={() => void next()}>
            {busy ? 'Saving…' : 'Continue'}
          </Button>
        </>
      )}
    </main>
  );
}
