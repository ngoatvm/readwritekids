import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { canonical } from './canonical';
import { lessonContent } from './lessonContent';

/**
 * The Flutter app runs the same check against its own copy of this snapshot
 * (flutter_app/test/parity_test.dart). If this fails after an intended change, make the same
 * change in the Flutter app, then run `npm run parity:update`.
 */
describe('parity with the Flutter app', () => {
  it('lesson content, wording and rules match the shared snapshot', () => {
    const snapshot = JSON.parse(readFileSync(resolve(__dirname, '../../test/parity/lesson-content.json'), 'utf8'));
    expect(canonical(lessonContent())).toEqual(snapshot);
  });
});
