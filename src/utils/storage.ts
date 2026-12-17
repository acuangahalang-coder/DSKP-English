import {
  createEmptyProgress,
  createSeedProgress,
  SEED_CLASSROOMS,
  SEED_PROFILES,
} from '../data/dskpDecks';
import type { AppState } from '../types/vocab';

const STORAGE_KEY = 'dskp_english_vocab_v1';

export function getInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return {
          activeProfileId: parsed.activeProfileId || parsed.profiles[0].id,
          profiles: parsed.profiles,
          progressByProfile: parsed.progressByProfile || createSeedProgress(),
          customDecks: Array.isArray(parsed.customDecks) ? parsed.customDecks : [],
          classrooms:
            Array.isArray(parsed.classrooms) && parsed.classrooms.length > 0
              ? parsed.classrooms
              : SEED_CLASSROOMS,
          soundEnabled: parsed.soundEnabled !== false,
        };
      }
    }
  } catch {
    // Fallback to clean seed state if storage is unavailable or corrupted
  }

  return {
    activeProfileId: SEED_PROFILES[0].id,
    profiles: SEED_PROFILES,
    progressByProfile: createSeedProgress(),
    customDecks: [],
    classrooms: SEED_CLASSROOMS,
    soundEnabled: true,
  };
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function ensureProfileProgress(state: AppState, profileId: string) {
  return state.progressByProfile[profileId] ?? createEmptyProgress();
}

// ---------------------------------------------------------------------------
// Patched Audio Engine: Continuous AudioContext Unlock, Web Audio SFX, &
// Chrome-Safe Web Speech Pronunciation with Keep-Alive & Visibility Hush
// ---------------------------------------------------------------------------

let AC: AudioContext | null = null;
let spKeep: number | null = null;
let pendingSpeakTimer: number | null = null;
let speechSafetyTimer: number | null = null;
let activeSpeakToken = 0;
let activeOnEnd: (() => void) | null = null;

function flushActiveOnEnd(): void {
  const cb = activeOnEnd;
  activeOnEnd = null;
  if (cb) {
    try {
      cb();
    } catch {
      // Ignore callback errors during cleanup
    }
  }
}

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!AC) {
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtor) {
        AC = new AudioCtor();
      }
    } catch {
      AC = null;
    }
  }
  if (AC && AC.state === 'suspended') {
    try {
      AC.resume().catch(() => {});
    } catch {
      // Ignore resume errors
    }
  }
  return AC;
}

export function unlockAudio(): void {
  ac();
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.1,
  wait = 0,
  enabled = true
): void {
  if (!enabled) return;
  const ctx = ac();
  if (!ctx) return;

  const schedule = () => {
    try {
      const t0 = ctx.currentTime + (wait || 0) + 0.005;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(gainPeak || 0.1, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.06);
    } catch {
      // Ignore Web Audio scheduling errors on restricted devices
    }
  };

  if (ctx.state === 'suspended') {
    try {
      ctx.resume().then(schedule).catch(() => {});
    } catch {
      // Ignore resume failure
    }
  } else {
    schedule();
  }
}

export const sfx = {
  click: (enabled = true) => tone(440, 0.05, 'triangle', 0.05, 0, enabled),
  good: (enabled = true) => {
    tone(680, 0.12, 'sine', 0.1, 0, enabled);
    tone(900, 0.18, 'sine', 0.1, 0.09, enabled);
  },
  bad: (enabled = true) => tone(220, 0.22, 'sawtooth', 0.06, 0, enabled),
  pop: (enabled = true) => tone(720, 0.09, 'square', 0.05, 0, enabled),
  win: (enabled = true) => {
    [523, 659, 784, 1047].forEach((f, i) => {
      tone(f, 0.24, 'sine', 0.1, i * 0.13, enabled);
    });
  },
};

export function playToneFeedback(
  kind: 'tap' | 'flip' | 'click' | 'pop' | 'good' | 'bad' | 'win',
  enabled = true
): void {
  if (!enabled) return;
  if (kind === 'good') sfx.good(enabled);
  else if (kind === 'bad') sfx.bad(enabled);
  else if (kind === 'win') sfx.win(enabled);
  else if (kind === 'pop') sfx.pop(enabled);
  else sfx.click(enabled);
}

export function hushSpeech(): void {
  activeSpeakToken += 1;
  try {
    if (pendingSpeakTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    if (speechSafetyTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(speechSafetyTimer);
      speechSafetyTimer = null;
    }
    if (spKeep !== null && typeof window !== 'undefined') {
      window.clearInterval(spKeep);
      spKeep = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore synthesis cancel errors
  } finally {
    flushActiveOnEnd();
  }
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakEnglishWord(
  text: string,
  enabled = true,
  callbacks?: SpeakCallbacks
): boolean {
  if (!enabled) return false;

  // Cleanly end any prior speaking state before starting the new utterance
  activeSpeakToken += 1;
  const myToken = activeSpeakToken;
  flushActiveOnEnd();

  if (pendingSpeakTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (speechSafetyTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(speechSafetyTimer);
    speechSafetyTimer = null;
  }
  if (spKeep !== null && typeof window !== 'undefined') {
    window.clearInterval(spKeep);
    spKeep = null;
  }

  // Immediate tactile audio & visual confirmation
  sfx.click(enabled);
  activeOnEnd = callbacks?.onEnd ?? null;
  callbacks?.onStart?.();

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    flushActiveOnEnd();
    return false;
  }

  try {
    const sy = window.speechSynthesis;
    if (sy.paused) {
      try {
        sy.resume();
      } catch {
        // Ignore resume failure
      }
    }

    const wasBusy = Boolean(sy.speaking || sy.pending);
    if (wasBusy) {
      try {
        sy.cancel();
      } catch {
        // Ignore cancel failure
      }
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-GB';
    utter.rate = 0.85;
    utter.pitch = 1.05;

    const vs = sy.getVoices?.() ?? [];
    let selectedVoice: SpeechSynthesisVoice | null = null;
    for (let i = 0; i < vs.length; i++) {
      if (/^en[-_]GB/i.test(vs[i].lang)) {
        selectedVoice = vs[i];
        break;
      }
    }
    if (!selectedVoice) {
      for (let i = 0; i < vs.length; i++) {
        if (/^en/i.test(vs[i].lang)) {
          selectedVoice = vs[i];
          break;
        }
      }
    }
    if (selectedVoice) {
      utter.voice = selectedVoice;
    }

    const cleanup = () => {
      if (myToken !== activeSpeakToken) return;
      if (spKeep !== null) {
        window.clearInterval(spKeep);
        spKeep = null;
      }
      if (speechSafetyTimer !== null) {
        window.clearTimeout(speechSafetyTimer);
        speechSafetyTimer = null;
      }
      flushActiveOnEnd();
    };

    utter.onstart = () => {
      if (myToken !== activeSpeakToken) return;
      if (spKeep !== null) {
        window.clearInterval(spKeep);
      }
      spKeep = window.setInterval(() => {
        if (myToken !== activeSpeakToken) {
          if (spKeep !== null) {
            window.clearInterval(spKeep);
            spKeep = null;
          }
          return;
        }
        try {
          if (!sy.speaking && !sy.pending) {
            if (spKeep !== null) {
              window.clearInterval(spKeep);
              spKeep = null;
            }
          } else if (sy.speaking) {
            sy.pause();
            sy.resume();
          }
        } catch {
          // Ignore keep-alive error
        }
      }, 8000);
    };

    utter.onend = cleanup;
    utter.onerror = cleanup;

    // Fallback safety timer in case headless/mobile browser drops onend
    speechSafetyTimer = window.setTimeout(cleanup, Math.max(1000, text.length * 145));

    const runSpeak = () => {
      if (myToken !== activeSpeakToken) return;
      try {
        sy.speak(utter);
      } catch {
        cleanup();
      }
    };

    if (wasBusy) {
      pendingSpeakTimer = window.setTimeout(() => {
        pendingSpeakTimer = null;
        runSpeak();
      }, 60);
    } else {
      runSpeak();
    }

    return true;
  } catch {
    if (myToken === activeSpeakToken) {
      flushActiveOnEnd();
    }
    return false;
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
  document.addEventListener('keydown', unlockAudio);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hushSpeech();
    else unlockAudio();
  });
}
