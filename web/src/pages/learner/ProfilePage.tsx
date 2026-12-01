import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AvatarBadge } from '../../components/common/AvatarBadge';
import { Button } from '../../components/common/Button';
import { ChildPicker } from '../../components/common/ChildPicker';
import { ParentGate } from '../../components/common/ParentGate';
import { useLearnerStore } from '../../stores/learnerStore';

/** The child's profile, with a way into the grown-ups area behind the parent gate. */
export default function ProfilePage() {
  const navigate = useNavigate();
  const child = useLearnerStore((s) => s.child)!;
  const hasSiblings = useLearnerStore((s) => s.children.length > 1);
  const [gate, setGate] = useState(false);

  return (
    <>
      <header className="flex items-center gap-3.5">
        <AvatarBadge emoji={child.avatar} />
        <h1 className="m-0 text-3xl font-bold text-accent-600">{child.nickname}</h1>
      </header>
      {hasSiblings && <ChildPicker />}
      <p className="m-0 text-sm text-ink-soft">Progress, settings and account controls are for grown-ups.</p>
      <Button variant="secondary" className="self-center" onClick={() => setGate(true)}>
        Grown-ups area
      </Button>
      {gate && (
        <ParentGate
          onCancel={() => setGate(false)}
          onPass={() => {
            setGate(false);
            navigate('/grown-ups');
          }}
        />
      )}
    </>
  );
}
