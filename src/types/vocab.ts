export type YearLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type StudyMode =
  | 'flashcard'
  | 'quiz'
  | 'match'
  | 'spell'
  | 'jumble'
  | 'listen'
  | 'sent';

export type CurriculumSource = 'DSKP' | 'Super Minds';

export type NavTab = 'explore' | 'progress' | 'builder' | 'classroom';

export type DeckStatusFilter = 'all' | 'not_started' | 'in_progress' | 'mastered';

export type DeckSortOption = 'year_asc' | 'progress_desc' | 'title_asc' | 'words_desc';

export interface VocabWord {
  id: string;
  word: string;
  meaning: string;
  pos?: string;
  example?: string;
  phonetic?: string;
  syllables?: string;
}

export interface SentenceQuestion {
  id: string;
  topic: string;
  prompt: string;
  hint: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface DeckHue {
  id: string;
  label: string;
  gradient: string;
  accent: string;
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  year: YearLevel;
  theme: string;
  cefrLevel: 'Pre-A1' | 'A1 Low' | 'A1 Mid' | 'A1 High' | 'A2 Low' | 'A2 Mid';
  curriculum?: CurriculumSource;
  unitTag?: string;
  sentenceTemplate?: string;
  sentenceQuestions?: SentenceQuestion[];
  icon: string;
  gradient: string;
  accent: string;
  isCustom?: boolean;
  createdBy?: string;
  words: VocabWord[];
}

export interface WordProgress {
  mastery: number; // 0 to 100
  correctCount: number;
  wrongCount: number;
  lastPracticedAt: string;
}

export interface SessionRecord {
  id: string;
  deckId: string;
  deckTitle: string;
  mode: StudyMode;
  correct: number;
  total: number;
  accuracy: number;
  durationSec: number;
  xpEarned: number;
  completedAt: string; // ISO string
}

export interface ProfileProgress {
  words: Record<string, WordProgress>;
  sessions: SessionRecord[];
  activityByDate: Record<string, number>; // YYYY-MM-DD -> count
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
}

export interface Profile {
  id: string;
  name: string;
  role: 'Murid' | 'Guru';
  avatar: string;
  year: YearLevel;
}

export interface ClassroomMember {
  id: string;
  name: string;
  avatar: string;
  role: 'Guru' | 'Murid';
  masteredWords: number;
  xp: number;
}

export interface Classroom {
  id: string;
  name: string;
  year: YearLevel;
  code: string;
  teacherName: string;
  gradient: string;
  assignedDeckIds: string[];
  members: ClassroomMember[];
}

export interface AppState {
  activeProfileId: string;
  profiles: Profile[];
  progressByProfile: Record<string, ProfileProgress>;
  customDecks: Deck[];
  classrooms: Classroom[];
  soundEnabled?: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

export interface QuizQuestion {
  word: VocabWord;
  prompt: string;
  subPrompt?: string;
  options: { id: string; label: string; isCorrect: boolean }[];
}

export interface MatchTile {
  tileId: string;
  wordId: string;
  side: 'en' | 'ms';
  text: string;
}

export interface WordDelta {
  wordId: string;
  word: string;
  meaning: string;
  before: number;
  after: number;
  delta: number;
}
