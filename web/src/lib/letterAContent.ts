import type { Cue } from './audio';

/**
 * Letter A lesson content. In production this comes from the CMS as a versioned,
 * reviewed lesson package. REVIEW STATUS: DRAFT, pending literacy specialist sign-off.
 */
export const LETTER_A = {
  id: 'letter-a',
  title: 'Letter Aa',
  reviewStatus: 'DRAFT - pending literacy specialist review',
  objective:
    'Child recognises uppercase A and lowercase a, knows the letter makes the sound /æ/ (as in "apple"), and can form both letters.',
  prerequisites: [] as string[],
  completionCriteria:
    'Accuracy >= 80% on identification and picture-sound items with <= 2 hints, and all trace strokes completed.',
  phoneme: { grapheme: 'a', ipa: '/æ/' },
  exampleWord: { word: 'apple', emoji: '🍎', initialPhoneme: '/æ/' },
  wordChoices: [
    { word: 'apple', emoji: '🍎', correct: true },
    { word: 'balloon', emoji: '🎈', correct: false },
    { word: 'sun', emoji: '☀️', correct: false },
  ],
  skills: {
    recognition: 'letter-recognition-A',
    sound: 'letter-sound-a',
    formation: 'letter-formation-A',
  },
};

// Audio cues. `text` is the on-screen caption AND the text-to-speech fallback.
// Replace with recorded en-ZA audio via `src` once voice recording is done.
export const CUES: Record<string, Cue> = {
  welcome: { id: 'welcome', text: "Hello! I'm Ollie the owl. Today we will learn a new letter!" },
  meetIntro: { id: 'meetIntro', text: 'Tap each letter to meet it.' },
  upper: { id: 'upper', text: 'This is capital A.', speak: 'This is capital A.' },
  lower: { id: 'lower', text: 'This is small a.', speak: 'This is small a.' },
  meetDone: { id: 'meetDone', text: 'Great! Capital A and small a are the same letter.' },
  hearIntro: {
    id: 'hearIntro',
    text: 'The letter a makes the sound "a", like at the start of apple. Tap to listen.',
  },
  sound: { id: 'sound', text: 'a, a, apple', speak: 'a. a. apple.' },
  hearSay: { id: 'hearSay', text: 'Now you say it: "a"! Tap when you have said it.' },
  identifyA: { id: 'identifyA', text: 'Can you find capital A?', speak: 'Can you find capital A?' },
  identifya: { id: 'identifya', text: 'Can you find small a?', speak: 'Can you find small a?' },
  identifyHint: { id: 'identifyHint', text: 'Here is a hint. Look at the glowing letter!' },
  identifyModel: { id: 'identifyModel', text: 'This is the one: a.', speak: 'This is the one.' },
  tryAgain: { id: 'tryAgain', text: "Nearly! Let's look again." },
  good: { id: 'good', text: 'Yes! Well done!' },
  traceUpper: { id: 'traceUpper', text: 'Trace capital A. Start at the big dot.' },
  traceLower: { id: 'traceLower', text: 'Now trace small a. Start at the big dot.' },
  traceHelp: { id: 'traceHelp', text: 'Watch the dot show the way, then you try.' },
  traceDone: { id: 'traceDone', text: 'Lovely tracing!' },
  wordIntro: { id: 'wordIntro', text: 'Apple starts with the sound "a". Apple!', speak: 'Apple. Apple starts with a.' },
  wordAsk: { id: 'wordAsk', text: 'Which picture starts with the sound "a"?', speak: 'Which picture starts with a, a, apple?' },
  wordWrong: { id: 'wordWrong', text: "That's a different sound. Listen: a, a, apple.", speak: 'a. a. apple.' },
  playIntro: { id: 'playIntro', text: 'Pop every A and a you can find! There is no hurry.' },
  playWrong: { id: 'playWrong', text: "That's a different letter. Keep looking for A or a." },
  playDone: { id: 'playDone', text: 'You found them all!' },
  celebrate: { id: 'celebrate', text: 'You learned the letter A! Well done!' },
};

export const WELL_DONE_NEXT = {
  secure: 'Great work! Ready for the next letter soon.',
  developing: "Let's visit Letter A again tomorrow. A little practice goes a long way.",
};
