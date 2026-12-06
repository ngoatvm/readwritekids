# ReadWrite Kids Web App

A React 18 + TypeScript web app and PWA for ReadWrite Kids, built with Vite. It mirrors the Flutter app's Milestone 1 scope and follows the ServiceMarket web app's architecture.

## Tech Stack
- **Framework**: React 18 with TypeScript
- **Build tool**: Vite, with `vite-plugin-pwa` (injectManifest service worker)
- **Routing**: React Router v6, lazy-loaded pages
- **Client state**: Zustand (persisted to localStorage)
- **Styling**: Tailwind CSS with a child-friendly palette (`tailwind.config.js`)
- **Font**: Andika (SIL OFL), bundled locally. Single-storey "a", designed for early readers.
- **Local storage**: the child's cache is encrypted (AES-GCM, `lib/secureStorage.ts`)
- **Server**: axios client (envelope unwrapping, one-at-a-time token refresh across tabs), TanStack Query
- **Testing**: Vitest + React Testing Library (set up, no tests written yet)

Server state uses axios and TanStack Query, as in ServiceMarket. The server is the master copy and the browser is a cache, so a child can always learn offline and results upload later.

## Project Structure
```
web/
├── src/
│   ├── components/
│   │   ├── common/        # Button, ConfirmDialog, ParentGate, PromptBubble, GlyphButton, ...
│   │   ├── layout/        # AppShell (tab bar), SessionGuard (one redirect rule, `lib/sessionRedirect`)
│   │   └── lessons/       # LessonPlayer, the seven letter steps, and reading/ (model, blend, find, spell)
│   ├── hooks/
│   │   ├── learner/       # useLessonProgress
│   │   └── lessons/       # useLater
│   ├── lib/               # lessons, letters, reading, writing, playGame (lesson content), lessonProgress (unlock and next-lesson rules), audio + recordedAudio, adaptive, tracing, apiClient, sync, ...
│   ├── pages/
│   │   ├── auth/          # Login, Register, ForgotPassword, ResetPassword, VerifyEmail
│   │   ├── parent/        # GrownUpsPage (dashboard, sync, consent, deletion)
│   │   ├── onboarding/    # Welcome, Consent, ChildSetup, Placement
│   │   ├── learner/       # Home, Journey, Rewards, Profile
│   │   └── lesson/        # LessonPage
│   ├── stores/            # authStore, learnerStore (server-backed cache), onboardingStore
│   ├── types/             # shared TypeScript types
│   ├── test/              # Vitest setup
│   ├── App.tsx            # Routes
│   ├── main.tsx           # Entry point
│   ├── sw.ts              # Service worker (precache)
│   └── index.css          # Tailwind + base styles
├── public/                # PWA icons (placeholders)
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── vitest.config.ts
```

## Getting Started
Start the backend on port 8080 first (see the root README). In dev, Vite proxies `/api` to it. For a deployed build set `VITE_API_BASE_URL` (see `.env.example`).
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run lint
npm test           # Vitest: curriculum match, rules, scoring, parity snapshot
npm run parity:update  # after the same change in both apps: rewrite both parity snapshots
npm run audio:script   # rewrite the recording script in docs/audio/
```

## Notes
- Sound uses the browser's text-to-speech. Recorded en-ZA audio replaces it later.
- PWA icons in `public/` are placeholders.
- Tests go next to the code as `*.test.ts(x)`, as in ServiceMarket.
- The child's cached profile and results are in localStorage (`learner-storage`), encrypted with a non-extractable key held in IndexedDB. Tokens are in `auth-tokens`. See `docs/SECURITY_AND_PRIVACY.md` for the trade-off.
- Password reset links open `/reset-password?token=...` and email confirmation links open `/verify-email?token=...` in this app.
- Several children per account: the picker is on the Me tab (when there is more than one child) and in the grown-ups area, where a child can also be added.
- Lessons: twelve letters (set 1: a s t p i n, set 2: m d g o c k) at `/lesson/:lessonId`. Content is in `lib/letters.ts` and the tracing shapes in `lib/tracing.ts`. Both must match the Flutter app's `letters.dart` and `tracing.dart` exactly (see `.kiro/steering/web-flutter-parity.md`).
- Reading: three blending lessons (`read-vc`, `read-cvc-1` after set 1, `read-cvc-2` after set 2), content in `lib/reading.ts`, must match the Flutter app's `reading.dart`.
- Writing (`lib/writing.ts`) and the letter pop game (`lib/playGame.ts`) behind the Write and Play tiles, matching the Flutter app.
- Recorded voice: `lib/recordedAudio.ts` lists files in `public/audio/en-ZA/` (written by `scripts/audio/sync_recordings.py`). Lines without a file use text-to-speech. See `docs/audio/VOICE_RECORDING_BRIEF.md`.
- Teaching order is explicit in `ALL_LESSONS` (`lib/lessons.ts`) and must match the curriculum prerequisites (a test checks this).
- `src/lib/parity/lessonContent.ts` builds the content compared with `src/test/parity/lesson-content.json`. The Flutter app checks the same snapshot.
