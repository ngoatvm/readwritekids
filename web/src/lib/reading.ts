import type { Cue } from './audio';
import { LETTER_LESSONS } from './letters';

/**
 * Reading lessons: blending letter sounds into words, using only letters already taught.
 * Listed in the backend curriculum (skill-map-v1.json) with the same ids and step ids.
 * Every word comes from that skill's decodable list in the skill map.
 *
 * KEEP IN SYNC with flutter_app/lib/features/lessons/data/reading.dart: same words, pictures
 * and wording.
 *
 * REVIEW STATUS: DRAFT, pending literacy specialist sign-off (words, pictures, task design).
 */
export interface BlendRound {
  word: string;
  /** The first choice is the right answer. The step shuffles them. */
  choices: string[];
}

export interface FindRound {
  word: string;
  /** The first option is the right answer. The step shuffles them. */
  opts: string[];
}

export interface ReadingLesson {
  kind: 'reading';
  id: string;
  /** Lower case, used in sentences: "Start reading two-sound words". */
  name: string;
  /** Short text on the Journey node and Home card. */
  badge: string;
  skill: string;
  steps: string[];
  modelWords: string[];
  blendRounds: BlendRound[];
  findRounds: FindRound[];
}

/** Pictures for the blending step. Draft: each must be checked for a clear, single meaning. */
export const WORD_PICTURES: Record<string, string> = {
  tap: '🚰',
  pin: '📌',
  pan: '🍳',
  nap: '😴',
  dog: '🐶',
  cat: '🐱',
  cap: '🧢',
  pig: '🐷',
};

const blend = (word: string, ...others: string[]): BlendRound => ({ word, choices: [word, ...others] });
const find = (word: string, ...others: string[]): FindRound => ({ word, opts: [word, ...others] });

export const READING_LESSONS: ReadingLesson[] = [
  {
    kind: 'reading',
    id: 'read-vc',
    name: 'reading two-sound words',
    badge: 'at',
    skill: 'bd-blend-vc',
    steps: ['welcome', 'model', 'find'],
    modelWords: ['at', 'in'],
    blendRounds: [],
    findRounds: [find('at', 'it', 'an'), find('in', 'an', 'is'), find('it', 'at', 'is'), find('an', 'in', 'as')],
  },
  {
    kind: 'reading',
    id: 'read-cvc-1',
    name: 'reading three-sound words',
    badge: 'sat',
    skill: 'bd-blend-cvc-1',
    steps: ['welcome', 'model', 'blend', 'find'],
    modelWords: ['sat', 'pin'],
    blendRounds: [blend('tap', 'pin', 'pan'), blend('pin', 'nap', 'tap'), blend('pan', 'tap', 'nap'), blend('nap', 'pan', 'pin')],
    findRounds: [find('sit', 'sat', 'pit'), find('tin', 'pin', 'tan'), find('pat', 'pit', 'tap'), find('nip', 'nap', 'pin')],
  },
  {
    kind: 'reading',
    id: 'read-cvc-2',
    name: 'reading more three-sound words',
    badge: 'dog',
    skill: 'bd-blend-cvc-2',
    steps: ['welcome', 'model', 'blend', 'find'],
    modelWords: ['mat', 'dog'],
    blendRounds: [blend('dog', 'cat', 'pig'), blend('cat', 'cap', 'dog'), blend('cap', 'pig', 'cat'), blend('pig', 'dog', 'cap')],
    findRounds: [find('mop', 'map', 'top'), find('kid', 'kit', 'did'), find('got', 'pot', 'not'), find('dim', 'dig', 'did')],
  },
];

/** What text-to-speech says for one letter's sound (the same as in the letter lessons). */
export function soundOf(letter: string): string {
  return LETTER_LESSONS.find((l) => l.lower === letter)?.soundSpeak ?? letter;
}

/** Everything a reading lesson says. `text` is the caption and the text-to-speech fallback. */
export function readingCues() {
  const c = (id: string, text: string, speak?: string): Cue => ({ id, text, ...(speak ? { speak } : {}) });
  return {
    welcome: c('reading.welcome', "Hello! I'm Ollie the owl. Today we will read some words!"),
    modelIntro: c('reading.modelIntro', 'Listen to Ollie read. Tap each word to hear its sounds, then the whole word.'),
    modelDone: c('reading.modelDone', 'Say the sounds, then say them fast. That is reading!'),
    blendIntro: c('reading.blendIntro', 'Tap each letter to hear its sound. Then find the picture.'),
    blendWrong: c('reading.blendWrong', 'Nearly! Say the sounds again.'),
    findHint: c('reading.findHint', 'Here is a hint. Look at the glowing word!'),
    tryAgain: c('tryAgain', "Nearly! Let's look again."),
    good: c('good', 'Yes! Well done!'),
    celebrate: c('reading.celebrate', 'You read some words! Well done!'),
  };
}

export type ReadingCues = ReturnType<typeof readingCues>;

/** Sounds, then the word: "s - a - t ... sat!" */
export function modelCue(word: string): Cue {
  const letters = word.split('');
  return {
    id: `model-${word}`,
    text: `${letters.join(' - ')} ... ${word}!`,
    speak: `${letters.map(soundOf).join('. ')}. ${word}.`,
  };
}

export function soundCue(letter: string): Cue {
  return { id: `sound-${letter}`, text: letter, speak: soundOf(letter) };
}

/** "Find the word" prompt for one round. */
export function findCue(word: string): Cue {
  return { id: `find-${word}`, text: `Find the word "${word}".`, speak: `Find the word. ${word}.` };
}

export const readingWellDone = (outcome: 'secure' | 'developing') =>
  outcome === 'secure'
    ? 'Great reading! More words are coming soon.'
    : "Let's read these words again tomorrow. A little practice goes a long way.";
