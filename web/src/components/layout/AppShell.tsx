import { NavLink, Outlet } from 'react-router-dom';

const TABS = [
  { to: '/', icon: '🏠', label: 'Home', end: true },
  { to: '/journey', icon: '🗺️', label: 'Journey', end: false },
  { to: '/stickers', icon: '⭐', label: 'Stickers', end: false },
  { to: '/me', icon: '🙂', label: 'Me', end: false },
];

/** Page frame with the bottom tab bar. */
export const AppShell: React.FC = () => (
  <div className="min-h-screen pb-[110px]">
    <div className="mx-auto flex max-w-[640px] flex-col gap-4 px-[18px] pt-5">
      <Outlet />
    </div>
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 flex justify-around bg-white px-2 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_12px_rgba(20,51,143,0.12)]"
    >
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `flex min-h-[64px] flex-1 flex-col items-center justify-center rounded-2xl text-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-sun-400 ${
              isActive ? 'bg-sky font-bold text-accent-600' : 'text-ink-soft'
            }`
          }
        >
          <span className="text-2xl" aria-hidden="true">
            {t.icon}
          </span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  </div>
);
