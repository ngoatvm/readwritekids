import { Link, useNavigate } from 'react-router-dom';
import { AvatarBadge } from '../../components/common/AvatarBadge';
import { Button } from '../../components/common/Button';
import { DashboardSection } from '../../components/parent/DashboardSection';
import { ChildrenCard } from '../../components/parent/ChildrenCard';
import { DataCard } from '../../components/parent/DataCard';
import { SkillList } from '../../components/parent/SkillList';
import { SyncCard } from '../../components/parent/SyncCard';
import { VerifyEmailCard } from '../../components/parent/VerifyEmailCard';
import { useDashboard } from '../../hooks/parent/useDashboard';
import { goingWell, lessonName, needsPractice } from '../../lib/dashboard';
import { friendlyDate } from '../../lib/dates';
import { homePracticeTips, recommendNext } from '../../lib/recommendation';
import { useAuthStore } from '../../stores/authStore';
import { useLearnerStore } from '../../stores/learnerStore';


/** Progress, settings, sync and data controls for the caregiver. Reached through the parent gate. */
export default function GrownUpsPage() {
  const navigate = useNavigate();
  const child = useLearnerStore((s) => s.child)!;
  const muted = useLearnerStore((s) => s.muted);
  const toggleMute = useLearnerStore((s) => s.toggleMute);
  const signedIn = useAuthStore((s) => s.status === 'authenticated');
  const { data, isLoading, error, refetch } = useDashboard();

  const rec = data ? recommendNext(data) : null;

  return (
    <main className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] py-5">
      <Link to="/me" className="self-start text-primary-600 underline">
        Back
      </Link>
      <header className="flex items-center gap-3.5">
        <AvatarBadge emoji={child.avatar} />
        <div>
          <h1 className="m-0 text-3xl font-bold text-accent-600">{child.nickname}</h1>
          <p className="m-0 text-sm text-ink-soft">Age {child.ageBand}</p>
        </div>
      </header>

      {!signedIn && (
        <section className="flex flex-col gap-3 rounded-card bg-white p-5 shadow-card">
          <p className="m-0">You are signed out. Results are saved on this device and will upload after you sign in.</p>
          <Button className="self-start" onClick={() => navigate('/reauth')}>
            Sign in
          </Button>
        </section>
      )}

      <VerifyEmailCard />
      <ChildrenCard />
      {isLoading && (
        <p role="status" className="m-0 text-ink-soft">
          Loading…
        </p>
      )}
      {error && (
        <>
          <p role="alert" className="m-0 text-danger-600">
            Could not load progress.
          </p>
          <Button variant="secondary" className="self-start" onClick={() => void refetch()}>
            Try again
          </Button>
        </>
      )}

      {data && rec && (
        <>
          {!data.fromServer && (
            <p className="m-0 text-sm text-ink-soft">
              Showing what is saved on this device. It may be missing results from other devices.
            </p>
          )}
          <DashboardSection title="Recommended next">
            <p className="m-0 text-xl font-bold">{rec.title}</p>
            <p className="m-0">{rec.reason}</p>
            {rec.lessonId && (
              <Button className="self-start" onClick={() => navigate(`/lesson/${rec.lessonId}`)}>
                Start lesson
              </Button>
            )}
          </DashboardSection>
          <DashboardSection title="Going well">
            {goingWell(data).length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Nothing here yet. Skills appear after the first lesson.</p>
            ) : (
              <SkillList skills={goingWell(data)} />
            )}
          </DashboardSection>
          <DashboardSection title="Needs a little more practice">
            {needsPractice(data).length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">Nothing right now.</p>
            ) : (
              <SkillList skills={needsPractice(data)} />
            )}
          </DashboardSection>
          <DashboardSection title="Try at home">
            <ul className="m-0 list-disc pl-5">
              {homePracticeTips(data).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </DashboardSection>
          <DashboardSection title="Recent activity">
            {data.recent.length === 0 ? (
              <p className="m-0 text-sm text-ink-soft">No lessons finished yet.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {data.recent.map((a, i) => (
                  <li key={`${a.finishedAt}-${i}`} className="flex justify-between gap-3">
                    <span>
                      {lessonName(a.lessonId)} <span className="text-sm text-ink-soft">{friendlyDate(a.finishedAt)}</span>
                    </span>
                    <span className={a.outcome === 'secure' ? 'text-success-600' : 'text-ink-soft'}>
                      {a.outcome === 'secure' ? 'Doing well' : 'More practice helps'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DashboardSection>
        </>
      )}

      <SyncCard />

      <DashboardSection title="Settings">
        <label className="flex items-center gap-3">
          <input type="checkbox" className="h-7 w-7" checked={!muted} onChange={toggleMute} />
          Sound on (captions always show)
        </label>
      </DashboardSection>

      <DataCard />
    </main>
  );
}
