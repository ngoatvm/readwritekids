import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { AppShell } from './components/layout/AppShell';
import { SessionGuard } from './components/layout/SessionGuard';

// Signed-out and setup pages
const WelcomePage = lazy(() => import('./pages/onboarding/WelcomePage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'));
const ConsentPage = lazy(() => import('./pages/onboarding/ConsentPage'));
const ChildSetupPage = lazy(() => import('./pages/onboarding/ChildSetupPage'));
const PlacementPage = lazy(() => import('./pages/onboarding/PlacementPage'));

// Child and grown-up pages
const HomePage = lazy(() => import('./pages/learner/HomePage'));
const JourneyPage = lazy(() => import('./pages/learner/JourneyPage'));
const RewardsPage = lazy(() => import('./pages/learner/RewardsPage'));
const ProfilePage = lazy(() => import('./pages/learner/ProfilePage'));
const LessonPage = lazy(() => import('./pages/lesson/LessonPage'));
const GrownUpsPage = lazy(() => import('./pages/parent/GrownUpsPage'));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* One guard decides where each session belongs: see lib/sessionRedirect */}
          <Route element={<SessionGuard />}>
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reauth" element={<LoginPage reauth />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/consent" element={<ConsentPage />} />
            <Route path="/child-setup" element={<ChildSetupPage />} />
            <Route path="/placement" element={<PlacementPage />} />

            <Route element={<AppShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/stickers" element={<RewardsPage />} />
              <Route path="/me" element={<ProfilePage />} />
            </Route>
            <Route path="/lesson/:lessonId" element={<LessonPage />} />
            <Route path="/grown-ups" element={<GrownUpsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
