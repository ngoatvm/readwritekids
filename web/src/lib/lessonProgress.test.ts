import { describe, expect, it } from 'vitest';
import { lessonProgress, nextLesson, nextLessonTitle, type SkillView } from './lessonProgress';
import { ALL_LESSONS, skillIdsOf } from './lessons';
import { choosePlayLetters } from './playGame';

const V = (level: SkillView['level'], due = false): SkillView => ({ level, due });
const done = (ids: string[]) => Object.fromEntries(ALL_LESSONS.filter((l) => ids.includes(l.id)).flatMap(skillIdsOf).map((s) => [s, V('secure')]));

describe('unlocking and the next lesson', () => {
  it('a new child starts with Letter A and everything else is locked', () => {
    const p = lessonProgress({});
    expect(p.map((x) => x.status)).toEqual(['new', ...ALL_LESSONS.slice(1).map(() => 'locked')]);
    expect(nextLessonTitle(nextLesson(p))).toBe('Start Letter A');
  });

  it('one practice opens the next lesson, even if not yet secure', () => {
    const p = lessonProgress({ 'letter-recognition-A': V('developing') });
    expect(p[0].status).toBe('practise');
    expect(p[1].status).toBe('new');
    expect(p[2].status).toBe('locked');
    expect(nextLesson(p).lesson.id).toBe('letter-s');
  });

  it('a lesson due for review comes before a new one', () => {
    const p = lessonProgress({ ...done(['letter-a']), 'letter-sound-a': V('consolidating', true) });
    expect(nextLesson(p)).toMatchObject({ kind: 'practise' });
    expect(nextLesson(p).lesson.id).toBe('letter-a');
  });

  it('reading opens after letter N, spelling after reading, set 2 after spelling', () => {
    const set1 = ['letter-a', 'letter-s', 'letter-t', 'letter-p', 'letter-i', 'letter-n'];
    expect(nextLesson(lessonProgress(done(set1))).lesson.id).toBe('read-vc');
    expect(nextLesson(lessonProgress(done([...set1, 'read-vc', 'read-cvc-1']))).lesson.id).toBe('write-cvc-1');
    expect(nextLesson(lessonProgress(done([...set1, 'read-vc', 'read-cvc-1', 'write-cvc-1']))).lesson.id).toBe('letter-m');
  });

  it('when everything is practised, the first lesson needing practice comes next', () => {
    const all = done(ALL_LESSONS.map((l) => l.id));
    expect(nextLesson(lessonProgress(all))).toMatchObject({ kind: 'visit' });
    const p = lessonProgress({ ...all, 'letter-sound-g': V('developing') });
    expect(nextLesson(p)).toMatchObject({ kind: 'repeat' });
    expect(nextLesson(p).lesson.id).toBe('letter-g');
  });
});

describe('letter pop game', () => {
  it('picks due letters first, then letters needing practice, then the rest, at most three', () => {
    const p = lessonProgress({
      ...done(['letter-a', 'letter-s', 'letter-t', 'letter-p']),
      'letter-recognition-P': V('consolidating', true),
      'letter-recognition-T': V('developing'),
    });
    expect(choosePlayLetters(p).map((l) => l.id)).toEqual(['letter-p', 'letter-t', 'letter-a']);
  });

  it('has nothing to play before any letter has been practised', () => {
    expect(choosePlayLetters(lessonProgress({}))).toEqual([]);
  });
});
