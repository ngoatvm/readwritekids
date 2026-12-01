import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { SPLASH, sessionRedirect } from '../../lib/sessionRedirect';
import { useAuthStore } from '../../stores/authStore';
import { isOnboarded, useLearnerStore } from '../../stores/learnerStore';
import { useOnboardingStore } from '../../stores/onboardingStore';

/** Sends the user to the right place for their session. All the rules live in lib/sessionRedirect. */
export const SessionGuard: React.FC = () => {
  const { pathname } = useLocation();
  const authStatus = useAuthStore((s) => s.status);
  const onboarded = useLearnerStore(isOnboarded);
  const hasConsent = useLearnerStore((s) => s.consent !== null);
  const hasChildDraft = useOnboardingStore((s) => s.draft !== null);
  const addingChild = useOnboardingStore((s) => s.adding);

  const to = sessionRedirect({ authStatus, onboarded, hasConsent, location: pathname, hasChildDraft, addingChild });
  if (to === SPLASH) return <LoadingSpinner />;
  if (to) return <Navigate to={to} replace />;
  return <Outlet />;
};
