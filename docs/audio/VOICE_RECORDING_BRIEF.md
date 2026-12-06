# Voice recording brief: Ollie the owl (en-ZA)

Status: **ready to send to a voice artist.** Nothing is recorded yet. Until files exist, both apps use the device's text-to-speech, which says letter names instead of sounds ("tee" for t). That makes the letter and reading lessons unsuitable for children, so recorded audio is the most important quality fix.

**Wait for the literacy specialist's answers on sounds before booking the session** (review pack questions B1 and E4). They decide how each sound and blended word should be said.

## What we need
- One voice for Ollie: warm, calm, clear, friendly. A young adult or adult voice with a natural South African English accent. Not a cartoon voice, and not rushed.
- **155 lines**, listed in [RECORDING_SCRIPT.md](RECORDING_SCRIPT.md), also available as a spreadsheet: [recording-script.csv](recording-script.csv). Most lines are a single short sentence.
- Estimated studio time: about 1.5 to 2 hours including retakes.

## How to say the lines
- Read exactly what is in "What to say". Children read the same words on screen as a caption.
- **Sounds are not letter names.** In sound lines, and wherever a letter appears in quotes, say the letter's sound:
  - Short and clean, with no added "uh". Say /t/, not "tuh".
  - Continuous sounds (s, n, m) can be held for about half a second: "sss", "nnn".
  - Short vowels are as in the example words: a as in apple, i as in insect.
- **Sound-by-sound words** ("s - a - t ... sat!"): each sound clearly, a short pause between sounds, then the whole word said naturally. Keep the same rhythm for every word. The specialist may ask for continuous blending ("sssaaat") instead (question E4).
- Praise ("Yes! Well done!") is warm but not over the top. "Nearly! Let's look again." is gentle and encouraging, never disappointed.
- Use a natural pace, a little slower than conversation, with clear word endings.

## Technical
- **One file per line**, named exactly as in the "File" column, for example `letter-s.sound.mp3`. The file name is how the apps find the recording.
- MP3, mono, 44.1 kHz, 128 kbps or better. Also keep the WAV masters.
- Leave about 0.2 seconds of silence at the start and end. No music, no effects (except the short "Pop!").
- Normalise loudness so all files sound equally loud (about -16 LUFS).
- Record in a quiet, treated room with no background noise or echo.

## Putting the files in the apps (developer)
1. Put the MP3 files in `audio/en-ZA/` in the ReadWriteKids repository, which is the master copy.
2. Run `python3 scripts/audio/sync_recordings.py` from the repository root. It copies the files into both apps (`web/public/audio/en-ZA/` and `flutter_app/assets/audio/en-ZA/`) and writes both apps' recording lists. It also reports any file whose name does not match a line, and how many lines still use text-to-speech.
3. Build both apps and listen to a full lesson of each kind.
4. Commit both repositories.

Partial recordings are fine. Any line without a file keeps using text-to-speech, and a file that fails to play also falls back to text-to-speech.

## When the lessons change
The script is generated from the lesson content, so it always matches what the apps say. After changing any wording, run (from `web/`):

```bash
npx vite-node ../scripts/audio/export_script.ts
```

Then record only the new or changed lines. They show up as new file names, or as lines whose wording changed in `recording-script.csv` (check the git diff).
