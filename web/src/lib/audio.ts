import { RECORDED_AUDIO } from './recordedAudio';

export interface Cue {
  id: string;
  text: string; // on-screen caption
  speak?: string; // TTS text if different from caption
  src?: string; // recorded audio file (preferred when present)
}

let muted = false;
let current: HTMLAudioElement | null = null;

export function setMuted(m: boolean) {
  muted = m;
  if (m) stop();
}

export function stop() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (current) {
    current.pause();
    current = null;
  }
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-ZA') ||
    voices.find((v) => v.lang === 'en-GB') ||
    voices.find((v) => v.lang.startsWith('en'))
  );
}

/** The recorded file for a cue, if there is one. */
export function recordedSrc(cue: Cue): string | undefined {
  if (cue.src) return cue.src;
  const file = RECORDED_AUDIO[cue.id];
  return file ? `/audio/en-ZA/${file}` : undefined;
}

/**
 * Plays a cue: the recorded file when one exists, otherwise text-to-speech. Resolves when
 * finished (or immediately if muted or unavailable). A file that fails to play falls back to
 * text-to-speech, so a missing recording never leaves the child without instructions.
 */
export function say(cue: Cue): Promise<void> {
  stop();
  if (muted) return Promise.resolve();
  const src = recordedSrc(cue);
  if (src) {
    return new Promise((resolve) => {
      const a = new Audio(src);
      current = a;
      let fellBack = false;
      const fallBack = () => {
        if (fellBack || current !== a) return;
        fellBack = true;
        void speak(cue).then(resolve);
      };
      a.onended = () => resolve();
      a.onerror = fallBack;
      a.play().catch(fallBack);
    });
  }
  return speak(cue);
}

function speak(cue: Cue): Promise<void> {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(cue.speak ?? cue.text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v?.lang ?? 'en-ZA';
    u.rate = 0.85;
    u.pitch = 1.1;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}
