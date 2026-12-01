# ReadWrite Kids: Milestone 1

Scope: child onboarding, home dashboard, lesson player, and an interactive Letter A lesson.
Status: working prototype. Runs locally, no backend.

## Framework decision: Flutter for mobile

Flutter is the mobile framework. The app is in `flutter_app/` (Android and iOS). The React web app in `web/` stays as a reference and a quick way to demo the lesson in a browser. The Flutter app is a port of the same Milestone 1 scope: same screens, same Letter A lesson, same adaptive rules, same stored data shape.

### Run the Flutter app

Flutter 3.47.1 is installed at `~/development/flutter` (not on PATH).

```
export PATH="$HOME/development/flutter/bin:$PATH"
cd flutter_app
flutter pub get
flutter analyze
flutter run                  # pick a connected device or emulator
flutter build apk --debug    # Android, verified
```

| Platform | Status |
|---|---|
| Android | Debug APK builds. Not yet run on a device or emulator. |
| iOS | Not verified. Needs the full Xcode app (`sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer`, `sudo xcodebuild -runFirstLaunch`) and CocoaPods. |
| Android licences | Run `flutter doctor --android-licenses` once. |

Flutter structure (same conventions as the ServiceMarket Flutter app: feature-first folders, Riverpod, go_router, `AppColors`/`AppTheme`, same lint rules): `lib/app/` (app, router), `lib/core/` (audio, config, providers, storage, theme), `lib/features/{home,learner,lessons,onboarding,profile}/` (each split into `application`, `data`, `presentation`), `lib/shared/` (widgets, constants, utils). See `flutter_app/README.md`.

Flutter notes:
- Andika font files are bundled in `assets/fonts` (SIL OFL), so there are no runtime font downloads.
- `flutter_tts` gives device text-to-speech. It currently uses Kotlin Gradle plugin code that Flutter warns will stop building in future versions; watch for a plugin update or replace it with recorded audio playback.
- Flutter is deprecating Intel Macs. This machine is Intel, so plan for an Apple Silicon build machine or CI.

### Run the web prototype

```
cd web
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build (with PWA service worker)
npm run lint
```

Sound uses the browser's text-to-speech. Turn the device volume up.

## Repository layout

Follows the ServiceMarket monorepo: one folder per client, shared `docs/`, and the backend at the repo root once it exists (Spring Boot `pom.xml` and `src/`, Milestone 2).

```
web/          React 18 + TypeScript + Vite + Tailwind + Zustand + React Router (PWA)
flutter_app/  Flutter mobile app (Android, iOS)
docs/         Product and engineering documents
```

## What is built

| Area | Where |
|---|---|
| Welcome, parent consent, child profile, avatar, short placement | `web/src/pages/onboarding/` |
| Home, journey map, stickers, profile and grown-up settings (parent gate, mute, delete all data) | `web/src/pages/learner/` |
| Lesson player (progress bar, pause confirmation, save) | `web/src/components/lessons/LessonPlayer.tsx` |
| Letter A steps: welcome, meet A/a, hear the sound, identify, trace, word link, letter-pop game, celebrate | `web/src/components/lessons/*Step.tsx` |
| Lesson content and audio cues (CMS-shaped data) | `web/src/lib/letterAContent.ts` |
| Rule-based adaptation and spaced review | `web/src/lib/adaptive.ts` |
| Tracing geometry and stroke checking | `web/src/lib/tracing.ts` |
| Local persistence and sync outbox | `web/src/stores/learnerStore.ts` |

### Adaptive rules (all visible in code)

- Identify: after 2 errors in a round, the correct letter glows and a hint is counted. After 3, the round drops to 2 choices.
- Trace: after 2 missed attempts at a stroke, an animated dot shows the path and the tolerance widens.
- Letter pop and word choice: after repeated errors, the correct answer glows. No timers, no lives, no score loss.
- Per skill, a session is "secure" at 80% accuracy or higher with 2 hints or fewer. Secure advances the review stage (review after 1, 3, 7, 21 days). Otherwise the stage resets and review is due tomorrow.
- Listening-only steps (welcome, meet, hear) give no evidence.
- Nothing diagnoses or labels the child. Stars are for finishing.

## Decisions

1. **Web prototype first, then Flutter.** The React prototype was built first for fast review. Flutter was then chosen for the mobile app and the logic was ported to Dart (`flutter_app/`). Keep the two in step until the web version is retired or frozen.
2. **Andika font** (SIL, designed for early readers), bundled locally with no third-party font calls. Its lowercase "a" is single-storey, matching the traced shape. Confirm with specialists which "a" form SA schools teach.
3. **Placement is 3 letter-recognition questions plus an age band.** It sets `startLevel` only. All children currently begin at Letter A.
4. **Consent and the parent gate are local.** The gate is an arithmetic question. There is no account, email or server yet.
5. **Pictures are emoji placeholders.** Replace with commissioned illustrations.
6. **No word building.** The only word is "apple", used for its initial sound, with a picture-choice task. No decoding uses untaught letters.

## Assumptions

- Letter A is first because you specified it. Common synthetic phonics sequences often start with s, a, t, p, i, n; the sequence needs specialist sign-off.
- Phoneme is /æ/ (short a, as in "apple"). In South African English the vowel may differ by accent; reviewers should confirm.
- Distractor letters in identification (O, T, M, L) are used for recognition only, not sound or blending.
- Ages 3-4 may need more guidance than the current lesson gives; not yet tested with children.

## Risks and open items

| Risk | Impact | Action |
|---|---|---|
| Curriculum is a draft and has not been reviewed (`reviewStatus` in content) | Educational validity | Literacy specialist review before any pilot |
| Text-to-speech cannot say isolated phonemes reliably ("a" is approximated) | Teaches the wrong sound | Record human en-ZA audio; cues support `src` files already |
| Tracing tolerance is untuned | Frustration or false passes | Test with real children and tablets; tune `tol` in `steps.tsx` |
| Browser TTS voices differ per device | Inconsistent experience | Resolved by recorded audio |
| localStorage is unencrypted | Weak protection if device is shared | Native secure storage plus encrypted local DB in the mobile build |
| Privacy text is draft | POPIA compliance | Legal review before collecting real data |
| Flutter app not yet run on a real device, emulator or iOS | Possible UI, touch or audio problems | Verified with analysis, a throwaway widget test of the whole flow (including simulated finger tracing) and an Android debug build. Please run it on a phone and click through once. |
| Text-to-speech may be missing or silent on a device | Child hears nothing | Captions always show; audio waits are capped at 8 seconds so lessons never stall |

## Not yet built (next milestones)

1. Real auth (caregiver accounts), Spring Boot API, PostgreSQL, sync endpoint using the outbox event ids for idempotency.
2. Parent dashboard (progress, strengths, recommendations, consent, downloads, subscription, deletion).
3. Offline lesson packages (service worker or native storage), download manager, conflict handling.
4. CMS and content review workflow.
5. Letters S, T, I, P, N, then blending and decoding.
6. Remaining deliverables: PRD, curriculum map, wireframes, high-fidelity designs, API spec, DB schema, test strategy, roadmap, pilot plan.
