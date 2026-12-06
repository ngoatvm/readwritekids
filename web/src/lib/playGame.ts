import type { Cue } from './audio';
import { isStarted, type LessonProgress } from './lessonProgress';
import type { LetterLesson } from './letters';

/**
 * The letter pop game behind the Play tile: a review game, not a step on the Journey. It uses
 * the pop step of the letter lessons for up to three letters the child has already practised.
 * Listed in the backend curriculum as `play-letters` with one step per letter (`pop-s` ...).
 *
 * KEEP IN SYNC with flutter_app/lib/features/lessons/data/play_game.dart.
 *
 * Rule (draft, pending literacy specialist review): letters due for review first, then letters
 * that need more practice, then the rest, each group in teaching order. At most three.
 */
export const PLAY_GAME_ID = 'play-letters';
export const PLAY_LETTERS_MAX = 3;

export interface PlayGame {
  kind: 'play';
  id: string;
  letters: LetterLesson[];
}

export function choosePlayLetters(progress: LessonProgress[]): LetterLesson[] {
  const letters = progress.filter((p) => p.lesson.kind === 'letter' && isStarted(p));
  const order = (s: LessonProgress['status']) => (s === 'due' ? 0 : s === 'practise' ? 1 : 2);
  return letters
    .map((p, i) => ({ p, i }))
    .sort((a, b) => order(a.p.status) - order(b.p.status) || a.i - b.i)
    .slice(0, PLAY_LETTERS_MAX)
    .map(({ p }) => p.lesson as LetterLesson);
}

/** The game for this child right now, or null before any letter has been practised. */
export function playGameFor(progress: LessonProgress[]): PlayGame | null {
  const letters = choosePlayLetters(progress);
  return letters.length ? { kind: 'play', id: PLAY_GAME_ID, letters } : null;
}

export const popStepId = (l: LetterLesson) => `pop-${l.lower}`;

export function playCues() {
  const c = (id: string, text: string): Cue => ({ id, text });
  return {
    welcome: c('play.welcome', "Let's play the letter pop game! Pop the letters you know."),
    celebrate: c('play.celebrate', 'Great playing! Well done!'),
  };
}

export const playWellDone = (outcome: 'secure' | 'developing') =>
  outcome === 'secure'
    ? 'Great playing! Come back and play again soon.'
    : 'Good playing! Playing again helps the letters stick.';
