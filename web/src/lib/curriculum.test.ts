import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, skillIdsOf, stepEvidence } from './lessons';
import { LETTER_LESSONS } from './letters';
import { PLAY_GAME_ID } from './playGame';
import { READING_LESSONS } from './reading';
import { recordingCsv, recordingMarkdown } from './recordingScript';
import { LETTER_FORMS } from './tracing';
import { WRITING_LESSONS } from './writing';
import { allCues } from './parity/lessonContent';

interface CurriculumLesson {
  id: string;
  prerequisites?: string[];
  wordsFrom?: string;
  words?: string[];
  steps: { id: string; evidenceSkills: string[] }[];
}
interface CurriculumSkill {
  id: string;
  decodableWords?: string[];
}
const root = resolve(__dirname, '../../..');
const map = JSON.parse(readFileSync(resolve(root, 'src/main/resources/curriculum/skill-map-v1.json'), 'utf8')) as {
  lessons: CurriculumLesson[];
  skills: CurriculumSkill[];
};
const lessonById = Object.fromEntries(map.lessons.map((l) => [l.id, l]));
const skillById = Object.fromEntries(map.skills.map((s) => [s.id, s]));

/** Words a reading or writing lesson puts in front of the child. */
function wordsOf(id: string): string[] {
  const r = READING_LESSONS.find((l) => l.id === id);
  if (r) return [...r.modelWords, ...r.blendRounds.flatMap((b) => b.choices), ...r.findRounds.flatMap((f) => f.opts)];
  const w = WRITING_LESSONS.find((l) => l.id === id)!;
  return [...w.modelWords, ...w.spellRounds.map((s) => s.word), ...w.spellRounds.flatMap((s) => s.tiles)];
}

describe('app lessons match the backend curriculum (skill-map-v1.json)', () => {
  it('every app lesson exists, with the same steps and the same evidence', () => {
    for (const l of [...ALL_LESSONS.map((x) => x.id), PLAY_GAME_ID]) {
      const c = lessonById[l];
      expect(c, `${l} is missing from the curriculum`).toBeTruthy();
      const server = Object.fromEntries(c.steps.filter((s) => s.evidenceSkills.length).map((s) => [s.id, s.evidenceSkills]));
      expect(stepEvidence(l), l).toEqual(server);
    }
  });

  it('reading and writing lessons step through the same ids as the server', () => {
    for (const l of [...READING_LESSONS, ...WRITING_LESSONS]) {
      expect(l.steps).toEqual(lessonById[l.id].steps.map((s) => s.id));
    }
  });

  it('the teaching order matches the curriculum prerequisites', () => {
    ALL_LESSONS.forEach((l, i) => {
      const pre = lessonById[l.id].prerequisites ?? [];
      expect(pre, l.id).toEqual(i === 0 ? [] : [ALL_LESSONS[i - 1].id]);
    });
  });

  it('every skill the apps score exists in the skill map', () => {
    for (const id of ALL_LESSONS.flatMap(skillIdsOf)) expect(skillById[id], id).toBeTruthy();
  });

  it('every word is decodable: on its skill list, listed on the lesson, and made of letters already taught', () => {
    const taught = new Set<string>();
    for (const l of ALL_LESSONS) {
      if (l.kind === 'letter') {
        taught.add(l.lower);
        continue;
      }
      const c = lessonById[l.id];
      const decodable = new Set(skillById[c.wordsFrom!].decodableWords);
      for (const w of wordsOf(l.id)) {
        if (w.length === 1) {
          expect(taught.has(w), `${l.id}: tile ${w} is not taught yet`).toBe(true);
          continue;
        }
        expect(decodable.has(w), `${l.id}: ${w} is not on ${c.wordsFrom}`).toBe(true);
        expect(c.words, `${l.id}: ${w} is missing from the curriculum lesson's words`).toContain(w);
        for (const ch of w) expect(taught.has(ch), `${l.id}: ${w} uses untaught letter ${ch}`).toBe(true);
      }
    }
  });

  it('every letter has tracing shapes for capital and small', () => {
    for (const l of LETTER_LESSONS) {
      expect(LETTER_FORMS[l.upper]?.strokes.length, l.upper).toBeGreaterThan(0);
      expect(LETTER_FORMS[l.lower]?.strokes.length, l.lower).toBeGreaterThan(0);
    }
  });
});

describe('spoken lines', () => {
  it('every id names exactly one line', () => {
    expect(() => allCues()).not.toThrow();
  });

  it('the committed recording script is up to date (run `npm run audio:script`)', () => {
    expect(readFileSync(resolve(root, 'docs/audio/recording-script.csv'), 'utf8')).toBe(recordingCsv());
    expect(readFileSync(resolve(root, 'docs/audio/RECORDING_SCRIPT.md'), 'utf8')).toBe(recordingMarkdown());
  });
});
