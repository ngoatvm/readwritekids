/**
 * Everything the two apps must agree on, as plain data: lesson content, every spoken line,
 * tracing shapes, step scoring, names, and what the progress rules decide in fixed scenarios.
 *
 * The same export is built in Dart (flutter_app/test/parity/lesson_content.dart). Both apps'
 * tests compare their export with the committed snapshot lesson-content.json, so a change in
 * one app without the other fails the tests. After an intended change in BOTH apps, run
 * `npm run parity:update` (in web/) to rewrite both snapshots.
 */
import type { Cue } from '../audio';
import { lessonName as idName, localSkillStrand, localSkillTitle } from '../dashboard';
import { lessonProgress, nextLesson, nextLessonTitle, type SkillView } from '../lessonProgress';
import { ALL_LESSONS, lessonBadge, lessonName, skillIdsOf, stepEvidence } from '../lessons';
import { LETTER_LESSONS, lessonCues, wellDoneText } from '../letters';
import { PLAY_GAME_ID, choosePlayLetters, playCues, playWellDone, popStepId } from '../playGame';
import { READING_LESSONS, WORD_PICTURES, findCue, modelCue, readingCues, readingWellDone, soundCue, soundOf } from '../reading';
import { recommendNext, homePracticeTips } from '../recommendation';
import { LETTER_FORMS, resample } from '../tracing';
import { WRITING_LESSONS, spellCue, writingCues, writingWellDone } from '../writing';

const r = (n: number) => Math.round(n * 1000) / 1000;
const sortObj = <T>(o: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/** Every spoken line by id. Throws if one id is used for two different lines. */
export function allCues(): Record<string, [string, string | null]> {
  const out: Record<string, [string, string | null]> = {};
  const reg = (c: Cue) => {
    const v: [string, string | null] = [c.text, c.speak ?? null];
    const p = out[c.id];
    if (p && (p[0] !== v[0] || p[1] !== v[1])) throw new Error(`Cue id ${c.id} is used for two different lines`);
    out[c.id] = v;
  };
  LETTER_LESSONS.forEach((l) => Object.values(lessonCues(l)).forEach(reg));
  [...wordsUsed()].sort().forEach((w) => [modelCue(w), findCue(w), spellCue(w)].forEach(reg));
  LETTER_LESSONS.forEach((l) => reg(soundCue(l.lower)));
  [readingCues(), writingCues(), playCues()].forEach((cs) => Object.values(cs).forEach(reg));
  return sortObj(out);
}

export function wordsUsed(): Set<string> {
  const words = new Set<string>();
  READING_LESSONS.forEach((l) =>
    [...l.modelWords, ...l.blendRounds.flatMap((b) => b.choices), ...l.findRounds.flatMap((f) => f.opts)].forEach((w) => words.add(w)),
  );
  WRITING_LESSONS.forEach((l) => [...l.modelWords, ...l.spellRounds.map((s) => s.word)].forEach((w) => words.add(w)));
  return words;
}

const V = (level: string, due = false): SkillView => ({ level: level as SkillView['level'], due });
const letterSkills = (level: string) =>
  Object.fromEntries(LETTER_LESSONS.flatMap(skillIdsOf).map((id) => [id, V(level)]));
const set1Skills = (level: string) =>
  Object.fromEntries(LETTER_LESSONS.slice(0, 6).flatMap(skillIdsOf).map((id) => [id, V(level)]));

/** Fixed progress scenarios, from a new child to everything going well. */
export const SCENARIOS: Record<string, Record<string, SkillView>> = {
  empty: {},
  aDev: { 'letter-recognition-A': V('developing'), 'letter-sound-a': V('secure'), 'letter-formation-A': V('consolidating') },
  asMixed: {
    ...Object.fromEntries(['letter-recognition-A', 'letter-sound-a', 'letter-formation-A', 'letter-sound-s', 'letter-formation-S'].map((id) => [id, V('secure')])),
    'letter-recognition-S': V('consolidating', true),
    'letter-recognition-T': V('developing'),
  },
  set1Done: set1Skills('secure'),
  set1ReadWrite: { ...set1Skills('secure'), 'bd-blend-vc': V('secure'), 'bd-blend-cvc-1': V('consolidating'), 'sp-segment-cvc': V('secure') },
  set2Started: { ...set1Skills('secure'), 'bd-blend-vc': V('secure'), 'bd-blend-cvc-1': V('secure'), 'sp-segment-cvc': V('secure'), 'letter-recognition-M': V('developing') },
  allLetters: { ...letterSkills('secure'), 'bd-blend-vc': V('secure'), 'bd-blend-cvc-1': V('secure'), 'sp-segment-cvc': V('secure') },
  cvc2Dev: { ...letterSkills('secure'), 'bd-blend-vc': V('secure'), 'bd-blend-cvc-1': V('secure'), 'sp-segment-cvc': V('secure'), 'bd-blend-cvc-2': V('developing') },
  allGood: { ...letterSkills('secure'), 'bd-blend-vc': V('secure'), 'bd-blend-cvc-1': V('secure'), 'sp-segment-cvc': V('secure'), 'bd-blend-cvc-2': V('secure') },
  dueMix: { ...letterSkills('secure'), 'letter-sound-k': V('secure', true), 'letter-recognition-D': V('developing'), 'bd-blend-vc': V('secure', true) },
};

export function lessonContent() {
  const letters = LETTER_LESSONS.map((l) => ({
    id: l.id,
    soundSpeak: l.soundSpeak,
    example: [l.exampleWord.word, l.exampleWord.emoji],
    choices: l.wordChoices.map((w) => [w.word, w.emoji, w.correct]),
    rounds: l.identifyRounds.map((x) => [x.target, x.opts]),
    others: l.playOthers,
    cueIds: sortObj(Object.fromEntries(Object.entries(lessonCues(l)).map(([k, v]) => [k, v.id]))),
    wellDone: [wellDoneText(l, 'secure'), wellDoneText(l, 'developing')],
  }));
  const reading = READING_LESSONS.map((l) => ({
    id: l.id, name: l.name, badge: l.badge, skill: l.skill, steps: l.steps, model: l.modelWords,
    blend: l.blendRounds.map((b) => [b.word, b.choices]), find: l.findRounds.map((f) => [f.word, f.opts]),
  }));
  const writing = WRITING_LESSONS.map((l) => ({
    id: l.id, name: l.name, badge: l.badge, skill: l.skill, steps: l.steps, model: l.modelWords,
    spell: l.spellRounds.map((s) => [s.word, s.tiles]),
  }));
  const misc = {
    pictures: sortObj(WORD_PICTURES),
    sounds: Object.fromEntries(LETTER_LESSONS.map((l) => [l.lower, soundOf(l.lower)])),
    wellDone: [readingWellDone('secure'), readingWellDone('developing'), writingWellDone('secure'), writingWellDone('developing'), playWellDone('secure'), playWellDone('developing')],
    play: { id: PLAY_GAME_ID, evidence: sortObj(stepEvidence(PLAY_GAME_ID)), pop: LETTER_LESSONS.map(popStepId), name: idName(PLAY_GAME_ID) },
  };
  const order = ALL_LESSONS.map((l) => ({
    id: l.id, name: lessonName(l), badge: lessonBadge(l), skills: skillIdsOf(l), evidence: sortObj(stepEvidence(l.id)), idName: idName(l.id),
  }));
  const labels = Object.fromEntries(ALL_LESSONS.flatMap(skillIdsOf).map((id) => [id, [localSkillTitle(id), localSkillStrand(id)]]));
  const forms = sortObj(
    Object.fromEntries(
      Object.entries(LETTER_FORMS).map(([k, f]) => [
        k,
        f.strokes.map((s) => `${s.pts.length}:${resample(s.pts, 12).map((p) => `${r(p.x)},${r(p.y)}`).join(' ')}`),
      ]),
    ),
  );
  const progress = Object.fromEntries(
    Object.entries(SCENARIOS).map(([k, v]) => {
      const p = lessonProgress(v);
      const n = nextLesson(p);
      const d = {
        fromServer: true, attemptCount: Object.keys(v).length ? 3 : 0, lastActivity: null, recent: [],
        skills: Object.entries(v).map(([id, s]) => ({ skillId: id, title: `T ${id}`, strand: localSkillStrand(id), level: s.level, reviewDue: s.due })),
      };
      const rec = recommendNext(d);
      const kindNext = (kind: string) => {
        const m = p.filter((x) => x.lesson.kind === kind);
        return m.some((x) => x.status !== 'locked') ? nextLesson(m).lesson.id : null;
      };
      return [k, {
        statuses: p.map((x) => `${x.lesson.id}:${x.status}:${x.dueSkills.join('+')}:${x.developingSkills.join('+')}`),
        next: [n.lesson.id, n.kind, n.first, nextLessonTitle(n)],
        nextReading: kindNext('reading'), nextWriting: kindNext('writing'),
        play: choosePlayLetters(p).map((l) => l.id),
        rec: [rec.title, rec.reason, rec.lessonId], tips: homePracticeTips(d),
      }];
    }),
  );
  return { letters, reading, writing, cues: allCues(), misc, order, labels, forms, progress };
}
