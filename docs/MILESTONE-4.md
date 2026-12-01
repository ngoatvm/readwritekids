# Milestone 4: password reset and the web app connected

## What was built
- **Password reset (backend):** `POST /api/auth/forgot-password` and `POST /api/auth/reset-password`. Hashed single-use tokens, 60-minute lifetime, 2-minute resend gap, always-200 forgot response, lockout cleared and all sessions revoked on reset. Migration `V2__password_reset_tokens.sql`. Email over SMTP, or a logged link in dev.
- **Flutter:** forgot-password screen, linked from sign-in.
- **Web app connected to the backend:** register, sign in, forgot and reset password, server consent, child setup and placement, outbox sync with retry, restore on a new browser, grown-ups dashboard (recommended next, going well, needs practice, sync, consent, delete child, sign out, delete account). Same design as Flutter: server is the master copy, the browser is a cache, learning works offline.

## How it was checked
- Backend reset flow: throwaway integration test against embedded PostgreSQL (deleted).
- Web: throwaway test driving the real pages and stores against the running backend (deleted). Covered: register, consent, child, attempt upload, offline queue then retry, sign out wipes local data, sign in restores child and progress, dashboard sections, forgot and reset through the UI with the token from the dev log, old password rejected and new accepted, delete child, delete account.
- `npm run lint`, `npm run build` (PWA service worker builds) and `flutter analyze` are clean.

## Not checked
- Real SMTP delivery (only the dev logging sender was exercised).
- Flutter forgot-password screen was analysed but not run.
- Real devices, iOS builds, and a real browser (tests use jsdom, so layout and the Web Locks path are untested).

## Assumptions
- Reset links open the web app, including for mobile users. No deep links yet.
- Tokens live in `localStorage` on the web. See the trade-off in `SECURITY_AND_PRIVACY.md`.

## Open items
| Item | Next action |
|---|---|
| Choose and configure the email provider | Set the `MAIL_*` variables (Milestone 5 renamed them to match ServiceMarket) |
| Email verification | Add once reset email works |
| Child picker for several children | Small UI step, server supports six |
| Local child data not encrypted (Flutter and web) | Encrypted database on mobile; review web storage |
| Data export (FR-15) | New endpoint |
| Content review by a literacy specialist | Before launch |

## Running locally
- Backend: `mvn spring-boot:test-run -Dspring-boot.run.main-class=za.co.readwritekids.DevServer` (embedded PostgreSQL, throwaway data, port 8080).
- Web: `cd web && npm run dev` (port 5173, proxies `/api`).
