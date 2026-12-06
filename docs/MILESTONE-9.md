# Milestone 9: Letter set 2, content checks and automated tests

Built in both the React web app and the Flutter app with the same content and rules.

## What was built

- **Letter set 2: m d g o c k.** Six letter lessons with the same seven steps as set 1, tracing shapes for each capital and small letter, and stickers. Example pictures: moon 🌙, dog 🐶, goat 🐐, octopus 🐙, cat 🐱, kite 🪁. The sound of c is spoken as "k".
- **Reading more three-sound words** (`read-cvc-2`, skill `bd-blend-cvc-2`). Model: mat, dog. Blend: dog, cat, cap, pig. Find: mop, kid, got, dim.
- **Spelling more three-sound words** (`write-cvc-2`). Model: mat. Spell: dog, cat, map, kid.
- **Fixed teaching order:** set 1, two reading lessons, first spelling, set 2, then the new reading and spelling lessons. It is written out in `ALL_LESSONS` (web) and `allLessons` (Flutter), and each lesson's prerequisite in the curriculum is the one before.
- **The letter pop game** now also reviews the set 2 letters (`pop-m` ... `pop-k`).
- **Grown-ups area:** a name for the new reading skill.

### Backend

- The curriculum has the eight new lessons. Lessons with words name the skill their words come from (`wordsFrom`).
- **Startup content check** (`CurriculumService.problems`). The server refuses to start if the skill map has a duplicate lesson, a repeated step, an unknown skill or prerequisite, a lesson word that is not on its skill's decodable list, a decodable word with a letter outside that skill's letters, or no review intervals. This keeps children from meeting words made of letters they have not been taught.

### Automated tests, kept in the repositories

| Where | Command | What it checks |
|---|---|---|
| `web/` | `npm test` (21 tests) | App lessons match the curriculum JSON: steps, evidence, teaching order, skills, every word decodable and made of taught letters. Every letter has tracing shapes. Every spoken-line id is unique. The committed recording script is up to date. Unlocking, the next lesson and the pop game's letter choice. Scoring and review spacing. Parity snapshot. |
| `flutter_app/` | `flutter test` (20 tests) | Parity snapshot. Unlocking and the next lesson, scoring and review spacing (the same cases as the web tests). Widgets: the parent gate (right answer, wrong then right, cancel), the password dialog (including the earlier crash on closing), the spelling step's score, and the pop game played through the lesson player. |
| repository root | `mvn test` (15 tests) | The real skill map has no problems, and broken maps are reported. The 80% and two-hint rule, per-letter pop game scoring, review spacing of 1, 3, 7 and 21 days, and replay in finish order. |

**Parity snapshot.** `lesson-content.json` holds all lesson content, every spoken line with its id, tracing shapes, step scoring, names, labels, and what the progress rules, recommendations and tips decide in ten fixed scenarios. A copy is committed in each repository (`web/src/test/parity/`, `flutter_app/test/parity/`). Each app's test builds the same export from its own code and compares it with its copy, so each repository can be tested on its own. Changing one app without the other fails its tests.

After an intended change made in **both** apps:

```bash
cd web
npm run parity:update   # rewrites both snapshots from the web app; then run flutter test
npm run audio:script    # rewrites docs/audio/ (the recording script now has 281 lines)
```

## How it was checked

- `npm test`, `npm run lint`, `npm run build`, `flutter test`, `flutter analyze`, `flutter build apk --debug` and `mvn test` all pass.
- The parity test was shown to fail when one word in the snapshot was changed.
- **Backend** (separate instance on port 8091, real database): the server started, so the real map passed the content check. A synced letter C lesson, `read-cvc-2`, `write-cvc-2` and a pop game with `pop-m` and `pop-k` were all applied and scored as the apps score them (for example `read-cvc-2` at 7 of 9 right came out "developing"). A `pop-z` step was rejected. The test account was deleted afterwards.

## Not checked

- The set 2 lessons on a real device, and iOS.
- Whether the kite emoji 🪁 shows on older Android phones (it was added to emoji in 2019).

## What you need to do

- **Restart the backend** (IntelliJ) so it knows the new lessons.
- Send the updated review pack (new section G) to the literacy specialist.
- The recording script grew to 281 lines. Record from the new version.
