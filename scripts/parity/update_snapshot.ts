/**
 * Rewrites the shared parity snapshot from the web app's lesson content. Run from web/:
 *
 *   npm run parity:update
 *
 * Only run it after making the SAME change in both apps. It writes the snapshot into both
 * repositories; the Flutter tests then fail until the Flutter app matches it.
 */
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lessonContent } from '../../web/src/lib/parity/lessonContent';
import { canonicalJson } from '../../web/src/lib/parity/canonical';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const text = canonicalJson(lessonContent());
const targets = [resolve(root, 'web/src/test/parity/lesson-content.json'), resolve(root, 'flutter_app/test/parity/lesson-content.json')];
for (const t of targets) {
  if (!existsSync(dirname(t))) {
    console.error(`Missing ${dirname(t)}. Is flutter_app/ (readwritekids-app) cloned next to web/?`);
    process.exit(1);
  }
  writeFileSync(t, text);
  console.log(`Wrote ${t}`);
}
