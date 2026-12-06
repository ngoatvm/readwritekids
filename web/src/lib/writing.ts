import type { Cue } from './audio';

/**
 * Writing lessons: hear a word, say its sounds, and pick a letter for each sound (spelling).
 * Uses only letters already taught. Listed in the backend curriculum (skill-map-v1.json).
 *
 * KEEP IN SYNC with flutter_app/lib/features/lessons/data/writing.dart.
 *
 * REVIEW STATUS: DRAFT, pending literacy specialist sign-off (words, task design).
 */
export interface SpellRound {
  word: string;
  /** Letter tiles to choose from: the word's letters plus two others. The step shuffles them. */
  tiles: string[];
}

export interface WritingLesson {
  kind: 'writing';
  id: string;
  /** Lower case, used in sentences: "Start spelling three-sound words". */
  name: string;
  badge: string;
  skill: string;
  steps: string[];
  modelWords: string[];
  spellRounds: SpellRound[];
}

const spell = (word: string, ...others: string[]): SpellRound => ({ word, tiles: [...word.split(''), ...others] });

export const WRITING_LESSONS: WritingLesson[] = [
  {
    kind: 'writing',
    id: 'write-cvc-1',
    name: 'spelling three-sound words',
    badge: '✏️',
    skill: 'sp-segment-cvc',
    steps: ['welcome', 'model', 'spell'],
    modelWords: ['sit'],
    spellRounds: [spell('sat', 'p', 'n'), spell('pin', 't', 's'), spell('tap', 's', 'i'), spell('pan', 'i', 't')],
  },
  {
    kind: 'writing',
    id: 'write-cvc-2',
    name: 'spelling more three-sound words',
    badge: '🖍️',
    skill: 'sp-segment-cvc',
    steps: ['welcome', 'model', 'spell'],
    modelWords: ['mat'],
    spellRounds: [spell('dog', 'a', 't'), spell('cat', 'o', 'k'), spell('map', 'd', 'i'), spell('kid', 'o', 's')],
  },
];

/** Everything a writing lesson says. `text` is the caption and the text-to-speech fallback. */
export function writingCues() {
  const c = (id: string, text: string, speak?: string): Cue => ({ id, text, ...(speak ? { speak } : {}) });
  return {
    welcome: c('writing.welcome', "Hello! I'm Ollie the owl. Today we will spell some words!"),
    modelIntro: c('writing.modelIntro', 'Listen to the sounds in the word. Each sound gets a letter. Tap the word to hear it.'),
    modelDone: c('writing.modelDone', 'Say the word, say each sound, and find a letter for each sound. That is spelling!'),
    spellHint: c('writing.spellHint', 'Here is a hint. Look at the glowing letter!'),
    tryAgain: c('writing.tryAgain', 'Nearly! Listen to the sounds again.'),
    good: c('good', 'Yes! Well done!'),
    celebrate: c('writing.celebrate', 'You spelled some words! Well done!'),
  };
}

export type WritingCues = ReturnType<typeof writingCues>;

/** "Spell the word" prompt for one round. */
export function spellCue(word: string): Cue {
  return { id: `spell-${word}`, text: `Spell the word "${word}".`, speak: `Spell the word. ${word}.` };
}

export const writingWellDone = (outcome: 'secure' | 'developing') =>
  outcome === 'secure'
    ? 'Great spelling! More words are coming soon.'
    : "Let's spell these words again tomorrow. A little practice goes a long way.";
