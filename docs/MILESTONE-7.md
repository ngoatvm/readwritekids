# Milestone 7: first reading (blending)

## What was built
Built in both the React web app and the Flutter app, with the same content and rules.

- **Two reading lessons** after Letter N on the Journey, unlocked by the same rule as the letters (once the lesson before has been practised):
  - **Reading two-sound words** (`read-vc`, skill `bd-blend-vc`): welcome, model (Ollie reads "at" and "in" sound by sound), then four rounds of **find the word** (Ollie says a word and the child picks it from three written words).
  - **Reading three-sound words** (`read-cvc-1`, skill `bd-blend-cvc-1`): welcome, model ("sat", "pin"), four rounds of **blend** (tap each letter to hear its sound, then pick the picture: tap, pin, pan, nap), then four rounds of find the word.
  - Every word is on that skill's decodable list in the skill map, and uses only a, s, t, p, i and n. This was checked once by script when the lessons were added. Nothing enforces it automatically yet.
- **Read tile on Home** opens the next reading lesson once the letters are done. Until then it says "Learn the letters first".
- **One list of lessons** (letters, then reading) drives the Journey, Home, the next-lesson rule and the grown-ups "Recommended next". Reading lessons show as teal nodes ("at", "sat").
- **Grown-ups area:** names, recommendations and a home tip for blending ("say the sounds of a short word slowly, like s-a-t ...").
- **Stickers:** a "Word reader" sticker after the first reading lesson.
- **Backend:** both lessons added to `skill-map-v1.json` and the two blending skills changed from planned to prototype. No code change.
- In the code, `letterProgress` became `lessonProgress` in both apps, since it now covers every lesson.

## How it was checked
All with throwaway tests, deleted afterwards.
- **Parity:** both apps exported all content and rules for the eight lessons and the result of nine progress scenarios. The scenarios ran from a new child to all reading going well, and included a reading lesson due for review. The export covered every model, sound and find prompt for every word, step scoring, names, badges, the offline skill labels, recommendations and home tips. **0 differences.**
- **Backend** (separate instance on port 8091, real database): both reading lessons were applied, a step not in the lesson was rejected, and the skill names matched the apps' offline labels. A three-sound attempt with 4 wrong pictures was scored "developing", the same as in the apps.
- **React** (real pages in jsdom): both reading lessons played start to finish through the lesson player, and the saved results had the right steps and scores. The Read tile is locked before the letters and then opens the right reading lesson. The Journey lock messages, the Word reader sticker, and a real upload through the app's sync to the server were also checked.
- **Flutter** (real widgets): every reading step for both lessons, the full lesson player for `read-vc` through to the celebration, the Read tile, Journey and Stickers.
- `npm run lint`, `npm run build`, `flutter analyze` and `mvn compile` pass.

## Not checked
- Real speech. With text-to-speech, sound-by-sound blending is weak: "t", "p" and "i" are usually read as letter names. **Recorded audio matters even more for reading than for letters.**
- Real devices and iOS.

## Assumptions (for literacy specialist review, see section E of the review pack)
- Reading opens after all six letters have been practised once.
- "Find the word" can be solved by matching the first letter. Some choices share a first letter (sit/sat, pat/pit, nip/nap), but not all.
- Picture words: tap, pin, pan, nap.
- Separate sounds ("s - a - t") rather than continuous blending.

## What you need to do
- **Restart the backend** (IntelliJ). Until then it rejects reading results, and the apps drop rejected results.
