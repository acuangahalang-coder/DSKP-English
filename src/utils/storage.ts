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

export function speakEnglishWord(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    const englishVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('en-gb')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en-us')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (englishVoice) {
      utter.voice = englishVoice;
    }
    utter.lang = englishVoice?.lang || 'en-GB';
    utter.rate = 0.92;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
