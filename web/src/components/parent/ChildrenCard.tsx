import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { ChildPicker } from '../common/ChildPicker';
import { MAX_CHILDREN, useLearnerStore } from '../../stores/learnerStore';
import { useAuthStore } from '../../stores/authStore';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { DashboardSection } from './DashboardSection';

/** Choose who is learning, or add another child (up to six). */
export const ChildrenCard: React.FC = () => {
  const navigate = useNavigate();
  const count = useLearnerStore((s) => s.children.length);
  const signedIn = useAuthStore((s) => s.status === 'authenticated');
  const setAdding = useOnboardingStore((s) => s.setAdding);
  return (
    <DashboardSection title="Children">
      <ChildPicker />
      {count < MAX_CHILDREN ? (
        <Button
          variant="secondary"
          className="self-start"
          disabled={!signedIn}
          onClick={() => {
            setAdding(true);
            navigate('/child-setup');
          }}
        >
          Add another child
        </Button>
      ) : (
        <p className="m-0 text-sm text-ink-soft">An account can have up to {MAX_CHILDREN} children.</p>
      )}
      {!signedIn && <p className="m-0 text-sm text-ink-soft">Sign in to add a child.</p>}
    </DashboardSection>
  );
};
