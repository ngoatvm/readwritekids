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

/** Plays a cue. Resolves when finished (or immediately if muted/unavailable). */
export function say(cue: Cue): Promise<void> {
  stop();
  if (muted) return Promise.resolve();
  if (cue.src) {
    return new Promise((resolve) => {
      const a = new Audio(cue.src);
      current = a;
      a.onended = () => resolve();
      a.onerror = () => resolve();
      a.play().catch(() => resolve());
    });
  }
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
