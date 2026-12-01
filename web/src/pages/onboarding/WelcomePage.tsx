import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export default function WelcomePage() {
  const navigate = useNavigate();
  return (
    <main className="mx-auto flex min-h-screen max-w-[640px] flex-col items-center justify-center gap-4 px-[18px] text-center">
      <div className="text-8xl" aria-hidden="true">
        🦉📚
      </div>
      <h1 className="m-0 text-3xl font-bold text-accent-600">ReadWrite Kids</h1>
      <p className="text-xl">Learn to read and write, one little step at a time.</p>
      <Button size="lg" onClick={() => navigate('/register')}>
        Create a grown-up account
      </Button>
      <Button variant="secondary" onClick={() => navigate('/login')}>
        I already have an account
      </Button>
      <p className="text-sm text-ink-soft">A parent or caregiver sets things up first.</p>
    </main>
  );
}
