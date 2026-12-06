import type { Cue } from './audio';

/**
 * The letter lessons, in teaching order. Each one uses the same seven steps (welcome, meet,
 * hear, identify, trace, word, play) and is listed in the backend curriculum
 * (skill-map-v1.json) with the same id and step ids, so results sync.
 *
 * KEEP IN SYNC with flutter_app/lib/features/lessons/data/letters.dart: same letters, words,
 * choices and wording.
 *
 * REVIEW STATUS: DRAFT, pending literacy specialist sign-off (order, sounds, words, pictures).
 * In production this comes from the CMS as versioned, reviewed lesson packages.
 */
export interface WordChoice {
  word: string;
  emoji: string;
  correct: boolean;
}

export interface IdentifyRound {
  target: string;
  opts: string[];
}

export interface LetterLesson {
  kind: 'letter';
  id: string;
  upper: string;
  lower: string;
  /** Spoken for the sound by text-to-speech. A stand-in until recorded en-ZA audio exists. */
  soundSpeak: string;
  exampleWord: { word: string; emoji: string };
  /** The first choice is the right answer. The step shuffles them. */
  wordChoices: WordChoice[];
  identifyRounds: IdentifyRound[];
  /** Letters mixed in with the targets in the pop game. */
  playOthers: string[];
}

const lesson = (
  upper: string,
  soundSpeak: string,
  word: [string, string],
  wrong: [string, string][],
  identifyRounds: [string, string[]][],
  playOthers: string[],
): LetterLesson => ({
  kind: 'letter',
  id: `letter-${upper.toLowerCase()}`,
  upper,
  lower: upper.toLowerCase(),
  soundSpeak,
  exampleWord: { word: word[0], emoji: word[1] },
  wordChoices: [
    { word: word[0], emoji: word[1], correct: true },
    ...wrong.map(([w, e]) => ({ word: w, emoji: e, correct: false })),
  ],
  identifyRounds: identifyRounds.map(([target, opts]) => ({ target, opts })),
  playOthers,
});

export const LETTER_LESSONS: LetterLesson[] = [
  lesson('A', 'a', ['apple', '🍎'], [['balloon', '🎈'], ['sun', '☀️']],
    [['A', ['A', 'O', 'T']], ['a', ['o', 'a', 't']], ['A', ['M', 'L', 'A']]],
    ['O', 'o', 'T', 't', 'M', 's', 'L']),
  lesson('S', 'sss', ['sun', '☀️'], [['cat', '🐱'], ['moon', '🌙']],
    [['S', ['S', 'O', 'M']], ['s', ['a', 's', 'm']], ['S', ['T', 'L', 'S']]],
    ['O', 'o', 'T', 't', 'M', 'a', 'L']),
  lesson('T', 't', ['tiger', '🐯'], [['fish', '🐟'], ['moon', '🌙']],
    [['T', ['T', 'L', 'O']], ['t', ['s', 't', 'o']], ['T', ['M', 'A', 'T']]],
    ['O', 'o', 'S', 's', 'M', 'a', 'L']),
  lesson('P', 'p', ['pig', '🐷'], [['cat', '🐱'], ['sun', '☀️']],
    [['P', ['P', 'M', 'O']], ['p', ['s', 'p', 'o']], ['P', ['T', 'L', 'P']]],
    ['O', 'o', 'S', 's', 'M', 'a', 'L']),
  lesson('I', 'i', ['insect', '🐛'], [['dog', '🐶'], ['moon', '🌙']],
    [['I', ['I', 'O', 'S']], ['i', ['a', 'i', 'm']], ['I', ['M', 'A', 'I']]],
    ['O', 'o', 'S', 's', 'M', 'a', 'T']),
  lesson('N', 'nnn', ['nose', '👃'], [['fish', '🐟'], ['hat', '🎩']],
    [['N', ['N', 'O', 'S']], ['n', ['a', 'n', 's']], ['N', ['T', 'P', 'N']]],
    ['O', 'o', 'S', 's', 'P', 'a', 'T']),
  // Letter set 2
  lesson('M', 'mmm', ['moon', '🌙'], [['sun', '☀️'], ['pig', '🐷']],
    [['M', ['M', 'S', 'O']], ['m', ['s', 'm', 'o']], ['M', ['T', 'P', 'M']]],
    ['O', 'o', 'S', 's', 'T', 'a', 'P']),
  lesson('D', 'd', ['dog', '🐶'], [['cat', '🐱'], ['sun', '☀️']],
    [['D', ['D', 'O', 'S']], ['d', ['a', 'd', 's']], ['D', ['T', 'P', 'D']]],
    ['O', 'o', 'S', 's', 'T', 'a', 'M']),
  lesson('G', 'g', ['goat', '🐐'], [['fish', '🐟'], ['moon', '🌙']],
    [['G', ['G', 'T', 'M']], ['g', ['a', 'g', 's']], ['G', ['P', 'S', 'G']]],
    ['O', 'o', 'S', 's', 'T', 'a', 'M']),
  lesson('O', 'o', ['octopus', '🐙'], [['cat', '🐱'], ['sun', '☀️']],
    [['O', ['O', 'S', 'T']], ['o', ['a', 'o', 's']], ['O', ['M', 'P', 'O']]],
    ['S', 's', 'T', 't', 'M', 'a', 'P']),
  lesson('C', 'k', ['cat', '🐱'], [['dog', '🐶'], ['sun', '☀️']],
    [['C', ['C', 'T', 'M']], ['c', ['t', 'c', 'm']], ['C', ['P', 'S', 'C']]],
    ['T', 't', 'S', 's', 'M', 'a', 'P']),
  lesson('K', 'k', ['kite', '🪁'], [['fish', '🐟'], ['moon', '🌙']],
    [['K', ['K', 'T', 'M']], ['k', ['a', 'k', 's']], ['K', ['P', 'S', 'K']]],
    ['T', 't', 'S', 's', 'M', 'a', 'P']),
];

/** Letter set 1 (a s t p i n) and set 2 (m d g o c k), for the teaching order in lib/lessons. */
export const LETTER_SET_1 = LETTER_LESSONS.slice(0, 6);
export const LETTER_SET_2 = LETTER_LESSONS.slice(6);

/** Skill ids for a letter, matching the backend curriculum. */
export const skillsOf = (l: LetterLesson) => ({
  recognition: `letter-recognition-${l.upper}`,
  sound: `letter-sound-${l.lower}`,
  formation: `letter-formation-${l.upper}`,
});

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * Everything the lesson says. `text` is the caption and the text-to-speech fallback.
 * Each id names exactly one spoken line, so it is also the recording's file name
 * (see docs/audio/VOICE_RECORDING_BRIEF.md). Lines that differ by letter start with the lesson id.
 */
export function lessonCues(l: LetterLesson) {
  const U = l.upper;
  const s = l.lower;
  const say = l.soundSpeak;
  const w = l.exampleWord.word;
  const c = (id: string, text: string, speak?: string): Cue => ({ id, text, ...(speak ? { speak } : {}) });
  return {
    welcome: c('letters.welcome', "Hello! I'm Ollie the owl. Today we will learn a new letter!"),
    meetIntro: c('letters.meetIntro', 'Tap each letter to meet it.'),
    upper: c(`${l.id}.upper`, `This is capital ${U}.`),
    lower: c(`${l.id}.lower`, `This is small ${s}.`),
    meetDone: c(`${l.id}.meetDone`, `Great! Capital ${U} and small ${s} are the same letter.`),
    hearIntro: c(`${l.id}.hearIntro`, `The letter ${s} makes the sound "${s}", like at the start of ${w}. Tap to listen.`),
    sound: c(`${l.id}.sound`, `${s}, ${s}, ${w}`, `${say}. ${say}. ${w}.`),
    hearSay: c(`${l.id}.hearSay`, `Now you say it: "${s}"! Tap when you have said it.`),
    identifyUpper: c(`${l.id}.identifyUpper`, `Can you find capital ${U}?`),
    identifyLower: c(`${l.id}.identifyLower`, `Can you find small ${s}?`),
    identifyHint: c('letters.identifyHint', 'Here is a hint. Look at the glowing letter!'),
    tryAgain: c('tryAgain', "Nearly! Let's look again."),
    good: c('good', 'Yes! Well done!'),
    traceUpper: c(`${l.id}.traceUpper`, `Trace capital ${U}. Start at the big dot.`),
    traceLower: c(`${l.id}.traceLower`, `Now trace small ${s}. Start at the big dot.`),
    traceHelp: c('letters.traceHelp', 'Watch the dot show the way, then you try.'),
    traceDone: c('letters.traceDone', 'Lovely tracing!'),
    wordIntro: c(`${l.id}.wordIntro`, `${cap(w)} starts with the sound "${s}". ${cap(w)}!`, `${cap(w)}. ${cap(w)} starts with ${say}.`),
    wordAsk: c(`${l.id}.wordAsk`, `Which picture starts with the sound "${s}"?`, `Which picture starts with ${say}, ${say}, ${w}?`),
    wordWrong: c(`${l.id}.wordWrong`, `That's a different sound. Listen: ${s}, ${s}, ${w}.`, `${say}. ${say}. ${w}.`),
    playIntro: c(`${l.id}.playIntro`, `Pop every ${U} and ${s} you can find! There is no hurry.`),
    playWrong: c(`${l.id}.playWrong`, `That's a different letter. Keep looking for ${U} or ${s}.`),
    playDone: c('letters.playDone', 'You found them all!'),
    pop: c('pop', '', 'Pop!'),
    celebrate: c(`${l.id}.celebrate`, `You learned the letter ${U}! Well done!`),
  };
}

export type LessonCues = ReturnType<typeof lessonCues>;

/** Shown after a lesson and on Home. */
export const wellDoneText = (l: LetterLesson, outcome: 'secure' | 'developing') =>
  outcome === 'secure'
    ? 'Great work! Ready for the next letter soon.'
    : `Let's visit Letter ${l.upper} again tomorrow. A little practice goes a long way.`;
