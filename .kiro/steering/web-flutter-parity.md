# Keep the Flutter app and the React web app in sync

ReadWrite Kids has two front ends that must offer the same experience:

- `flutter_app/` (Android, iOS, Chrome). Its own git repository: `ngoatvm/readwritekids-app`.
- `web/` (React PWA). In the parent repository: `ngoatvm/readwritekids`.

## Rule

Every user-facing change is built in **both** apps in the same piece of work, unless the user
explicitly says it is for one app only. This covers features, lesson content, wording, rules
(adaptation, recommendations, session redirects), validation, error messages and bug fixes.

- Content and rules must match exactly: lesson steps, prompts, word lists, thresholds, review
  intervals, labels shown to grown-ups. When one app has a data file (for example
  `web/src/lib/...Content.ts`), the other has the matching Dart file with the same values.
- The backend contract is shared. If a change needs an API or curriculum change
  (`src/main/resources/curriculum/skill-map-v1.json`), make it once in the backend and use it
  from both apps.
- When fixing a bug in one app, check whether the other app has the same bug and fix it there too,
  or say clearly why it does not apply.
- Platform-only work is fine when it cannot apply to the other app (for example Android signing,
  the PWA service worker, the system share sheet). Say so in the summary.

## Before calling the work done

1. Verify both apps: `npm test`, `npm run lint` and `npm run build` in `web/`, `flutter test` and
   `flutter analyze` in `flutter_app/`, and `mvn test` for backend changes. After an intended
   content or rule change in both apps, run `npm run parity:update` (and `npm run audio:script` if
   spoken lines changed) in `web/`, then run both test suites again.
2. State in the summary what changed in each app, and anything that is deliberately different.
3. Update docs for both (`web/README.md`, `flutter_app/README.md`, milestone docs).
4. Commit to both repositories when asked to commit (they are separate git repositories).
