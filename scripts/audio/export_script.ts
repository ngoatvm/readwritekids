/**
 * Writes the voice recording script from the lesson content, so the script always matches what
 * the apps say. Run from web/:
 *
 *   npm run audio:script
 *
 * Output: docs/audio/recording-script.csv and docs/audio/RECORDING_SCRIPT.md.
 * The cue id is the file name: record each line as <id>.mp3 (see VOICE_RECORDING_BRIEF.md).
 */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordingCsv, recordingLines, recordingMarkdown } from '../../web/src/lib/recordingScript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const lines = recordingLines();
writeFileSync(resolve(root, 'docs/audio/recording-script.csv'), recordingCsv(lines));
writeFileSync(resolve(root, 'docs/audio/RECORDING_SCRIPT.md'), recordingMarkdown(lines));
console.log(`Wrote ${lines.length} lines.`);
