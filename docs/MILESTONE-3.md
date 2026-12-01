# Milestone 3: Connect the Flutter App and Parent Dashboard

Scope agreed: connect the apps to the backend (caregiver sign-in, consent, child profiles from the server, progress sync), then add the parent dashboard. **This milestone covers the Flutter app. The web app is not connected yet** (see "Not done").

## Delivered (Flutter, `flutter_app/`)

| Area | What it does |
|---|---|
| Sign-in | Create account, sign in, sign out, delete account. Tokens live in the Keychain or Android Keystore. A saved session is restored on launch. |
| Consent | Shown from the server. The caregiver can only accept the notice version this app actually displays. If the server moves on, the app asks for an update instead of accepting blindly. |
| Child profile | Created on the server after consent and placement. The same id is used on the device and the server. |
| Offline learning | Lessons only touch the local copy, so a child can always learn: signed in or out, online or offline. |
| Sync | Each finished lesson is queued, then uploaded after the lesson, on launch, on return to the app, and by "Sync now". Failures retry with a 30 second to 5 minute back-off. The server's skill states replace local ones once nothing is waiting. |
| New device | Signing in restores consent, child profile, skills and a short history from the server. |
| Shared device | A different caregiver signing in starts with a clean device. Sign-out removes the child's data from the device. |
| Parent dashboard | Behind the parent gate. Recommended next lesson with the reason, what is going well, what needs practice, things to try at home, recent activity, sync status, sound setting, consent, delete child, sign out, delete account. Falls back to the copy on the device when offline. |

Key files: `lib/core/network` (Dio client with one-at-a-time token refresh), `lib/features/auth`, `lib/features/learner`, `lib/features/sync`, `lib/features/parent`, `lib/app/session_redirect.dart` (all routing rules in one testable function).

## How it was verified

Throwaway tests (deleted afterwards, not requested) ran the app's real controllers against the live backend on an embedded PostgreSQL, and rendered the screens in widget tests. Passed:

- Routing rules across the session states (loading, signed out, signed in, consent given or not, set up or not, with and without child details).
- Register, consent required before creating a child, child creation, background sync, skill states from the server.
- Offline: a lesson recorded with no connection queues, the app stays signed in, the dashboard falls back to local data, and everything uploads after reconnecting.
- Resending an already-uploaded result is a no-op.
- Six parallel calls with an expired access token cause exactly one refresh, and the session survives.
- A second device restores the child and progress. A wrong password is rejected. A restart restores the session.
- Sign-out wipes the device. A different caregiver on the same device starts clean.
- Delete child, withdraw consent, delete account.
- Screens: welcome, register (button enables only for a valid email and a long enough password), login, and the dashboard with local data (sections, pending-upload warning on sign-out, "sign in first" for server actions).

Two real defects were found this way and fixed: a Flutter assertion (a list tile inside a card would show a red error screen in debug builds) and, earlier, router refreshes restarting the lesson. Also removed: Spring's generated default password in the backend log.

Not verified: a real device or emulator (none available here), iOS (needs Xcode on an Apple Silicon machine or CI), real text-to-speech, load, and a hosted backend.

## Decisions
1. **Child can always learn.** The router only blocks the child's area when setup is incomplete. A signed-out device with local data still opens Home and lessons. Sign-in is needed for setup, sync and server actions.
2. **The server is the master copy, the device is a cache.** Skill states from the server win once everything has uploaded.
3. **Offline never signs you out.** Only an explicit 401 from the refresh call does.
4. **One refresh at a time.** The server revokes a session if a used refresh token appears again, so the client serialises refreshes.
5. **UTC timestamps everywhere** on the wire.
6. **Redirect rules are a pure function** (`sessionRedirect`) so they can be tested without a UI.
7. **Dev backend without Docker:** `DevServer` (test sources, not shipped) starts the API on an embedded PostgreSQL.

## Run it

```
# 1. Backend (throwaway embedded PostgreSQL, port 8080)
mvn spring-boot:test-run -Dspring-boot.run.main-class=za.co.readwritekids.DevServer

# 2. Flutter app
export PATH="$HOME/development/flutter/bin:$PATH"
cd flutter_app && flutter run                              # Android emulator reaches the host at 10.0.2.2
flutter run --dart-define=API_BASE_URL=http://localhost:8080   # iOS simulator (default on iOS)
flutter run --dart-define=API_BASE_URL=http://<your-LAN-IP>:8080   # real phone on the same Wi-Fi
```

Debug builds allow plain HTTP to the local backend. Release builds are HTTPS only.

## Assumptions
- One active child per device for now. Signing in on a new device picks the caregiver's first child. The server already supports up to six, so a child picker is the next small step.
- Grown-ups see progress in words ("Going well", "Needs a little more practice"), not scores. Labels need curriculum review.
- The recommendation rules (new, due for review, still developing, going well) are simple and explainable. Only Letter A exists, so "next lesson" is always Letter A for now.

## Risks and open items
| Item | Impact | Next action |
|---|---|---|
| Not run on a real device or emulator | Touch, audio and layout surprises | Run on an Android phone and the iOS simulator and click through |
| Web app not connected | Web and mobile disagree | Done in Milestone 4 |
| Child data cached in plain app storage (`shared_preferences`) | Readable on a rooted or backed-up device | Move to an encrypted local database; tokens are already in the keystore |
| No email verification | Unverified emails | Password reset added in Milestone 4 |
| Sign-out discards results that have not uploaded | Lost progress | The dialog warns and shows the count. Consider blocking sign-out until synced |
| One child restored per new device | Multi-child families | Child picker |
| Server consent version must match the bundled notice | A server-side version bump locks old app versions out of lessons until updated | Coordinate notice changes with app releases |
| Parent gate is an arithmetic question | Weak against a determined older child | Acceptable for the pilot; consider a stronger gate |
| Draft privacy text, no legal review | Compliance | POPIA review |

## Not done
- **Web app connection** (sign-in, consent, sync, dashboard). The web app still stores everything in the browser.
- Account recovery, email verification, data export, multiple-child picker, subscriptions, offline lesson downloads beyond the built-in lesson.
- Automated tests are not part of the repository (none were requested). The verification above can be turned into committed tests on request.
