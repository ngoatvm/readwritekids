# Milestone 6: six letter lessons (a, s, t, p, i, n)

## What was built
Built in both the React web app and the Flutter app, with the same content and rules. Both repositories now carry this as a standing rule (`.kiro/steering/web-flutter-parity.md`).

- **Lesson engine.** The seven Letter A steps (welcome, meet, hear, identify, trace, word, play) now take the letter as input. One data file per app lists the letters: `web/src/lib/letters.ts` and `flutter_app/lib/features/lessons/data/letters.dart`. Tracing shapes for every capital and small letter are in `tracing.ts` and `tracing.dart`.
- **Five new lessons:** `letter-s`, `letter-t`, `letter-p`, `letter-i`, `letter-n`, in the skill-map order. The Journey used to show s, t, i, p, n, which did not match the map, and now follows it.
- **Backend.** The five lessons were added to `skill-map-v1.json` with the same step ids, and their 15 skills changed from planned to prototype. No code change was needed: the server already validates and scores any lesson in the map.
- **Scoring per lesson.** Each step now counts for the current letter's skills, the same as the server's `evidenceSkills`.
- **Journey.** Every letter is shown. A letter opens once the one before it has been practised at least once. Locked letters say which letter to finish first.
- **Next lesson rule,** shared by Home, the Journey highlight and the grown-ups "Recommended next" (`letterProgress.ts` and `letter_progress.dart`). In order: a letter due for review, then the next new letter, then a letter that needs more practice, otherwise all is going well. It is built from skill states only, so the device and the grown-ups area agree.
- **Stickers:** one per letter practised, plus the tracing star.
- **Route:** `/lesson/:lessonId` in both apps. Unknown or locked lessons go back Home.
- Letter A's wording is unchanged.

## How it was checked
All with throwaway tests, deleted afterwards.
- **Parity:** both apps exported every letter, picture choice, identify round, pop-game letter, cue (caption and speech), well-done text, tracing shape (12 sampled points per stroke) and the result of six progress scenarios. A script compared the two exports and found 0 differences. Letter A's cues were also compared to the wording before this change: none changed.
- **Backend** (separate instance on port 8091, real database): S and N results were applied, an unknown lesson was rejected, and skill titles and strands came back correctly. The curriculum endpoint lists all six lessons.
- **React** (real pages in jsdom): Home suggests A, then S, and A comes first again when due. Journey locks and unlocks correctly. A locked or unknown lesson URL goes Home. Stickers show what was practised. For all six letters, welcome → meet → hear → identify (3 rounds) → trace screen, plus the word choices and the pop game (5 targets, scored 5/0/0). A Letter P result updated P's skills and uploaded through the real sync, and the server scored it secure.
- **Flutter** (real widgets): the same Home, Journey, Stickers and per-letter step checks for all six letters, plus scoring for letter T.
- `npm run lint`, `npm run build`, `flutter analyze` and `mvn compile` all pass.

## Not checked
- Tracing with a real finger or mouse for the new shapes. The shapes render and the matching code is unchanged, but nobody has traced S, P or N yet.
- How the new letters sound with real text-to-speech voices.
- Real devices and iOS.

## Assumptions (all need literacy specialist review)
- The order a, s, t, p, i, n, and unlocking after one practice rather than after "secure".
- The example words and pictures: sun, tiger, pig, insect, nose. Insect (🐛) and nose (👃) are the weakest choices.
- The look-alike letters used in the identify and pop steps. Letters that are easy to confuse (b/d/p/q, I/l) were avoided.
- Stroke order and starting points for each letter.
- Speech: "sss" and "nnn" are spoken for s and n. t, p and i are spoken as the plain letter, which most voices read as the letter name. **Recorded audio is needed before children use these lessons.**

## What you need to do
- **Restart the backend** (IntelliJ). Until it restarts, it does not know the new lessons and rejects their results. Rejected results are dropped from the device and cannot come back.
- Send the updated review pack (`docs/curriculum/LITERACY_REVIEW_PACK.md`) with `SKILL_MAP.md`.

## Next
Done in Milestone 7: first reading lessons. Then writing and review games.
