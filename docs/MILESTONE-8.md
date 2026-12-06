# Milestone 8: Write and Play tiles, and recorded-voice support

All four Home tiles now work. Built in both the React web app and the Flutter app with the same content and rules.

## What was built
- **Write tile: spelling three-sound words** (`write-cvc-1`, skill `sp-segment-cvc`). It comes after the reading lessons on the Journey.
  - Ollie models "sit" sound by sound, then gives four words to spell: sat, pin, tap, pan.
  - For each word, Ollie says it and the child taps a letter for each sound, in order. Right letters fill the boxes and say their sound.
  - After two wrong letters, Ollie says the word sound by sound and the next letter glows (a hint). "Hear it again" is free.
- **Play tile: the letter pop game** (`play-letters`). A review game, not a step on the Journey. It reuses the pop game from the letter lessons for up to three letters the child has practised, choosing letters due for review first, then letters needing practice, then the rest. Each letter counts as practice for recognising that letter only, so one weak letter does not mark the others down.
- **Stickers:** "Word speller" after the first spelling lesson.
- **Grown-ups area:** names, a recommendation and a home tip for spelling. The game shows as "Letter pop game" in recent activity.
- **Backend:** both lessons added to the curriculum, and `sp-segment-cvc` changed to prototype. No code change.

### Recorded voice: ready for a voice artist
- **Every spoken line has its own id** (177 in total), so each recording matches exactly one line. Lines that differ by letter start with the lesson id, for example `letter-s.sound`.
- **Playback in both apps.** When a line has a recording, the apps play it. Otherwise they use text-to-speech. A recording that fails to play falls back to speech (once).
  - Web: `web/public/audio/en-ZA/`, listed in `web/src/lib/recordedAudio.ts`. The offline cache now includes the recordings.
  - Flutter: `assets/audio/en-ZA/`, listed in `lib/core/audio/recorded_audio.dart`, played with the `audioplayers` package.
- **Recording script, generated from the lesson code:** [audio/RECORDING_SCRIPT.md](audio/RECORDING_SCRIPT.md) and [audio/recording-script.csv](audio/recording-script.csv). It has 155 lines, each with its file name and notes such as "say the sound, not the letter name". It is written by `scripts/audio/export_script.ts`, which stops with an error if one id is ever used for two different lines.
- **Brief for the voice artist:** [audio/VOICE_RECORDING_BRIEF.md](audio/VOICE_RECORDING_BRIEF.md) covers the voice, how to say sounds and blends, file format and loudness.
- **Adding recordings:** put the files in `audio/en-ZA/` and run `python3 scripts/audio/sync_recordings.py`. It copies them into both apps and writes both lists, so the two apps always play the same files.

### Literacy review pack
Section F was added: spelling by choosing tiles versus writing, picking letters in order, where spelling sits, and the size and content of the review game.

## How it was checked
All with throwaway tests, deleted afterwards.
- **Parity:** both apps exported all content, all 177 spoken lines with their ids, the step scoring, names, labels, recommendations, tips and the game's letter choice for nine progress scenarios. **0 differences**, and no id is used for two different lines.
- **Backend** (separate instance on port 8091, real database): spelling and the game were applied. Game results were scored per letter (T with misses came out "developing", S and A did not). An unknown pop step was rejected.
- **React** (real pages in jsdom):
  - The Write and Play tiles are locked, then open the right lesson. The game page goes Home when no letter has been practised.
  - In the pop game, a letter due for review came first, then one needing practice, then the rest. The saved steps were right.
  - In the spelling lesson, four words were spelled with 2 wrong taps, and the hint glowed. The score was 12 right, 2 errors, 1 hint.
  - A listed recording is played, and a failing one falls back to speech once.
  - A real upload of both lessons through the app's sync was accepted by the server.
- **Flutter** (real widgets): the tiles, the Journey, the spelling step with the same score, the full pop game in the lesson player, and the recording lookup.
- `npm run lint`, `npm run build`, `flutter analyze`, `flutter build apk --debug` (to check the new audio package builds for Android) and `mvn compile` all pass.

## Not checked
- Playing real recordings, because none exist yet. The code paths were tested with stand-ins.
- Real devices and iOS.

## What you need to do
- **Restart the backend** (IntelliJ) so it knows the new lessons.
- **Send the voice brief once the specialist has answered B1 and E4.** Then add the files and run the sync script.
