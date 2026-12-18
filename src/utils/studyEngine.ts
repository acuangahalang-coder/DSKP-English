import type {
  CurriculumSource,
  Deck,
  DeckStatusFilter,
  DeckSortOption,
  MatchTile,
  ProfileProgress,
  QuizQuestion,
  SentenceQuestion,
  StudyMode,
  VocabWord,
  WordDelta,
  YearLevel,
} from '../types/vocab';

export const MASTERY_THRESHOLD = 80;

export function updateWordMastery(
  current: number,
  isCorrect: boolean,
  modeWeight = 1
): number {
  if (isCorrect) {
    const gain = Math.round((current < 50 ? 35 : 25) * modeWeight);
    return Math.min(100, current + gain);
  }
  const penalty = Math.round(20 * modeWeight);
  return Math.max(0, current - penalty);
}

export function getDeckStats(deck: Deck, progress: ProfileProgress) {
  const total = deck.words.length;
  if (total === 0) {
    return { total: 0, mastered: 0, practiced: 0, percent: 0, status: 'not_started' as const };
  }
  let mastered = 0;
  let practiced = 0;
  let sumMastery = 0;
  for (const w of deck.words) {
    const m = progress.words[w.id]?.mastery ?? 0;
    sumMastery += m;
    if (m >= MASTERY_THRESHOLD) mastered += 1;
    if (m > 0 || (progress.words[w.id]?.wrongCount ?? 0) > 0) practiced += 1;
  }
  const percent = Math.round(sumMastery / total);
  const status =
    mastered === total
      ? ('mastered' as const)
      : practiced > 0
      ? ('in_progress' as const)
      : ('not_started' as const);

  return { total, mastered, practiced, percent, status };
}

export function getOverallStats(decks: Deck[], progress: ProfileProgress) {
  const allWords = decks.flatMap((d) => d.words);
  const uniqueIds = new Set(allWords.map((w) => w.id));
  let masteredWords = 0;
  for (const id of uniqueIds) {
    if ((progress.words[id]?.mastery ?? 0) >= MASTERY_THRESHOLD) {
      masteredWords += 1;
    }
  }
  const completedDecks = decks.filter((d) => {
    const s = getDeckStats(d, progress);
    return s.total > 0 && s.mastered === s.total;
  }).length;

  const sessionCount = progress.sessions.length;
  const avgAccuracy =
    sessionCount > 0
      ? Math.round(
          progress.sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessionCount
        )
      : 0;

  return {
    totalWords: uniqueIds.size,
    masteredWords,
    completedDecks,
    totalDecks: decks.length,
    sessionCount,
    avgAccuracy,
    xp: progress.xp,
    streakDays: progress.streakDays,
  };
}

export function filterAndSortDecks(
  decks: Deck[],
  progress: ProfileProgress,
  opts: {
    year: YearLevel | 'all' | 'custom';
    curriculum?: 'all' | CurriculumSource;
    query: string;
    status: DeckStatusFilter;
    sort: DeckSortOption;
  }
): Deck[] {
  const q = opts.query.trim().toLowerCase();

  const filtered = decks.filter((deck) => {
    if (opts.year === 'custom' && !deck.isCustom) return false;
    if (typeof opts.year === 'number' && deck.year !== opts.year) return false;

    if (opts.curriculum && opts.curriculum !== 'all') {
      const deckSource: CurriculumSource = deck.curriculum ?? 'DSKP';
      if (deckSource !== opts.curriculum) return false;
    }

    if (opts.status !== 'all') {
      const stats = getDeckStats(deck, progress);
      if (stats.status !== opts.status) return false;
    }

    if (q) {
      const hay = [
        deck.title,
        deck.description,
        deck.theme,
        deck.curriculum ?? 'DSKP',
        deck.unitTag ?? '',
        `tahun ${deck.year}`,
        ...deck.words.flatMap((w) => [w.word, w.meaning]),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (opts.sort === 'year_asc') {
      if (a.year !== b.year) return a.year - b.year;
      return a.title.localeCompare(b.title);
    }
    if (opts.sort === 'progress_desc') {
      const pa = getDeckStats(a, progress).percent;
      const pb = getDeckStats(b, progress).percent;
      if (pb !== pa) return pb - pa;
      return a.year - b.year;
    }
    if (opts.sort === 'words_desc') {
      return b.words.length - a.words.length;
    }
    return a.title.localeCompare(b.title);
  });
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildQuizQuestions(
  words: VocabWord[],
  distractorPool: VocabWord[],
  rng: () => number = Math.random
): QuizQuestion[] {
  const pool = distractorPool.length >= 4 ? distractorPool : words;
  return shuffleArray(words, rng).map((word) => {
    const targetMeaning = word.meaning.trim().toLowerCase();
    const seenMeanings = new Set<string>([targetMeaning]);
    const others: VocabWord[] = [];
    for (const candidate of shuffleArray(
      pool.filter((p) => p.id !== word.id),
      rng
    )) {
      const m = candidate.meaning.trim().toLowerCase();
      if (!m || seenMeanings.has(m)) continue;
      seenMeanings.add(m);
      others.push(candidate);
      if (others.length === 3) break;
    }

    const options = shuffleArray(
      [
        { id: word.id, label: word.meaning, isCorrect: true },
        ...others.map((o) => ({ id: o.id, label: o.meaning, isCorrect: false })),
      ],
      rng
    );

    return {
      word,
      prompt: word.word,
      subPrompt: word.phonetic || word.pos,
      options,
    };
  });
}

export interface ShuffledSentenceQuestion {
  id: string;
  topic: string;
  prompt: string;
  hint: string;
  options: string[];
  correctAnswer: string;
  linkedWord: VocabWord;
}

export function buildSentenceQuestions(
  deck: Deck,
  distractorPool: VocabWord[],
  rng: () => number = Math.random
): ShuffledSentenceQuestion[] {
  const usedWordIds = new Set<string>();
  const findMatchingWord = (
    q: SentenceQuestion,
    answer: string,
    qIndex: number
  ): VocabWord => {
    const ansLower = answer.trim().toLowerCase();
    const promptLower = q.prompt.toLowerCase();
    const hintLower = q.hint.toLowerCase();
    const optionSet = new Set(q.options.map((opt) => opt.trim().toLowerCase()));

    const pickBest = (candidates: VocabWord[]) =>
      candidates.find((w) => !usedWordIds.has(w.id)) ?? candidates[0];

    const exactAnswer = deck.words.filter((w) => w.word.trim().toLowerCase() === ansLower);
    let chosen: VocabWord | undefined = pickBest(exactAnswer);

    if (!chosen) {
      const exactOption = deck.words.filter((w) => optionSet.has(w.word.trim().toLowerCase()));
      chosen = pickBest(exactOption);
    }

    if (!chosen) {
      const boundaryMatches = deck.words.filter((w) => {
        const wEsc = w.word.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const mEsc = w.meaning.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wRe = wEsc ? new RegExp(`\\b${wEsc}\\b`, 'i') : null;
        const mRe = mEsc ? new RegExp(`\\b${mEsc}\\b`, 'i') : null;
        return Boolean((wRe && wRe.test(promptLower)) || (mRe && mRe.test(hintLower)));
      });
      chosen = pickBest(boundaryMatches);
    }

    if (!chosen) {
      chosen =
        deck.words.find((w) => !usedWordIds.has(w.id)) ??
        deck.words[qIndex % deck.words.length];
    }

    usedWordIds.add(chosen.id);
    return chosen;
  };

  if (deck.sentenceQuestions && deck.sentenceQuestions.length > 0) {
    return deck.sentenceQuestions.map((q, idx) => {
      const correctAnswer = q.options[q.correctIndex] ?? q.options[0];
      const shuffledOptions = shuffleArray([...q.options], rng);
      return {
        id: q.id,
        topic: q.topic,
        prompt: q.prompt,
        hint: q.hint,
        options: shuffledOptions,
        correctAnswer,
        linkedWord: findMatchingWord(q, correctAnswer, idx),
      };
    });
  }

  // Fallback synthesis from deck words & example sentences (for DSKP & custom decks)
  const pool = distractorPool.length >= 4 ? distractorPool : deck.words;
  return shuffleArray(deck.words, rng)
    .slice(0, Math.min(6, deck.words.length))
    .map((word, idx) => {
      const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'i');
      const prompt =
        word.example && regex.test(word.example)
          ? word.example.replace(regex, '___')
          : `The word for "${word.meaning}" is ___.`;

      const seenWords = new Set<string>([word.word.trim().toLowerCase()]);
      const distractors: string[] = [];
      for (const candidate of shuffleArray(
        pool.filter((p) => p.id !== word.id),
        rng
      )) {
        const w = candidate.word.trim().toLowerCase();
        if (!w || seenWords.has(w)) continue;
        seenWords.add(w);
        distractors.push(candidate.word);
        if (distractors.length === 3) break;
      }

      const options = shuffleArray([word.word, ...distractors], rng);
      return {
        id: `${deck.id}-auto-sq-${idx}`,
        topic: deck.theme,
        prompt,
        hint: `Maksud: ${word.meaning}`,
        options,
        correctAnswer: word.word,
        linkedWord: word,
      };
    });
}

export function buildMatchPairs(
  words: VocabWord[],
  maxPairs = 6,
  rng: () => number = Math.random
): MatchTile[] {
  const chosen = shuffleArray(words, rng).slice(0, Math.min(maxPairs, words.length));
  const tiles: MatchTile[] = [];
  for (const w of chosen) {
    tiles.push({ tileId: `${w.id}-en`, wordId: w.id, side: 'en', text: w.word });
    tiles.push({ tileId: `${w.id}-ms`, wordId: w.id, side: 'ms', text: w.meaning });
  }
  return shuffleArray(tiles, rng);
}

export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function checkSpellingAnswer(input: string, target: string): boolean {
  return normalizeAnswer(input) === normalizeAnswer(target);
}

export function buildMaskedHint(word: string): string {
  return word
    .split(' ')
    .map((part) => {
      if (part.length <= 2) return `${part[0] ?? ''}_`;
      const chars = part.split('');
      return chars
        .map((ch, idx) => (idx === 0 || idx === chars.length - 1 ? ch : '_'))
        .join(' ');
    })
    .join('   ');
}

export function buildJumbleLetters(
  word: string,
  rng: () => number = Math.random
): { id: string; char: string }[] {
  const clean = word.replace(/\s+/g, '').toUpperCase().split('');
  const letters = clean.map((char, idx) => ({ id: `${idx}-${char}`, char }));
  if (letters.length <= 1) return letters;
  const shuffled = shuffleArray(letters, rng);
  // Avoid returning exact unscrambled sequence when possible
  if (
    shuffled.map((l) => l.char).join('') === clean.join('') &&
    new Set(clean).size > 1
  ) {
    [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
  }
  return shuffled;
}

export const STREAK_MILESTONES: Array<{ days: number; title: string; icon: string }> = [
  { days: 3, title: 'Mula Konsisten', icon: '🌱' },
  { days: 7, title: 'Juara Mingguan', icon: '🔥' },
  { days: 14, title: 'Jaguh Dua Minggu', icon: '⚡' },
  { days: 30, title: 'Ikon DSKP', icon: '🏆' },
  { days: 60, title: 'Legenda Kata', icon: '👑' },
];

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStreakMilestoneStatus(streakDays: number) {
  const safeDays = Math.max(0, streakDays);
  const unlocked = STREAK_MILESTONES.filter((m) => safeDays >= m.days);
  const nextMilestone = STREAK_MILESTONES.find((m) => safeDays < m.days) ?? null;
  const currentMilestone = unlocked[unlocked.length - 1] ?? null;

  const prevTarget = currentMilestone?.days ?? 0;
  const nextTarget = nextMilestone?.days ?? (currentMilestone?.days || 60);
  const span = Math.max(1, nextTarget - prevTarget);
  const progressPercent = nextMilestone
    ? Math.min(100, Math.round(((safeDays - prevTarget) / span) * 100))
    : 100;

  return {
    currentDays: safeDays,
    currentMilestone,
    nextMilestone,
    unlockedMilestones: unlocked,
    progressPercent,
    remainingDays: nextMilestone ? nextMilestone.days - safeDays : 0,
  };
}

export function computeStreak(
  lastActiveDate: string | null,
  currentStreak: number,
  todayStr: string
): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === todayStr) return Math.max(1, currentStreak);

  const prev = new Date(`${lastActiveDate}T00:00:00Z`).getTime();
  const curr = new Date(`${todayStr}T00:00:00Z`).getTime();
  const diffDays = Math.round((curr - prev) / 86_400_000);
  if (diffDays === 1) return Math.max(1, currentStreak) + 1;
  return 1;
}

export function getYearMasteryBreakdown(decks: Deck[], progress: ProfileProgress) {
  const years: YearLevel[] = [1, 2, 3, 4, 5, 6];
  return years.map((year) => {
    const yearDecks = decks.filter((d) => d.year === year);
    const words = yearDecks.flatMap((d) => d.words);
    if (words.length === 0) {
      return { year, percent: 0, mastered: 0, total: 0 };
    }
    let mastered = 0;
    let sum = 0;
    for (const w of words) {
      const m = progress.words[w.id]?.mastery ?? 0;
      sum += m;
      if (m >= MASTERY_THRESHOLD) mastered += 1;
    }
    return {
      year,
      percent: Math.round(sum / words.length),
      mastered,
      total: words.length,
    };
  });
}

export function getWeakWords(
  decks: Deck[],
  progress: ProfileProgress,
  limit = 8
): Array<{ word: VocabWord; deckTitle: string; deckId: string; mastery: number; wrongCount: number }> {
  const results: Array<{
    word: VocabWord;
    deckTitle: string;
    deckId: string;
    mastery: number;
    wrongCount: number;
  }> = [];

  for (const deck of decks) {
    for (const word of deck.words) {
      const wp = progress.words[word.id];
      if (!wp) continue;
      if (wp.mastery < MASTERY_THRESHOLD || wp.wrongCount > 0) {
        results.push({
          word,
          deckTitle: deck.title,
          deckId: deck.id,
          mastery: wp.mastery,
          wrongCount: wp.wrongCount,
        });
      }
    }
  }

  return results
    .sort((a, b) => a.mastery - b.mastery || b.wrongCount - a.wrongCount)
    .slice(0, limit);
}

export function getHeatmapDays(
  activityByDate: Record<string, number>,
  totalDays = 84,
  endDate: Date = new Date()
) {
  const days: Array<{ date: string; count: number }> = [];
  for (let i = totalDays - 1; i >= 0; i -= 1) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    const key = getLocalDateKey(d);
    days.push({ date: key, count: activityByDate[key] ?? 0 });
  }
  return days;
}

export function validateDeckDraft(draft: {
  title: string;
  words: Array<{ word: string; meaning: string }>;
}): { valid: boolean; error?: string } {
  if (draft.title.trim().length < 2) {
    return { valid: false, error: 'Sila masukkan tajuk dek sekurang-kurangnya 2 aksara.' };
  }
  const cleanWords = draft.words.filter(
    (w) => w.word.trim().length > 0 && w.meaning.trim().length > 0
  );
  if (cleanWords.length < 2) {
    return {
      valid: false,
      error: 'Sila isi sekurang-kurangnya 2 perkataan berserta maksud Bahasa Melayu.',
    };
  }
  return { valid: true };
}

export function applySessionOutcome(
  progress: ProfileProgress,
  deck: Deck,
  mode: StudyMode,
  outcomes: Array<{ word: VocabWord; isCorrect: boolean }>,
  durationSec: number,
  nowIso?: string
): { nextProgress: ProfileProgress; deltas: WordDelta[]; xpEarned: number; accuracy: number } {
  const effectiveIso = nowIso ?? new Date().toISOString();
  const todayStr = nowIso ? nowIso.slice(0, 10) : getLocalDateKey();
  const weight = mode === 'flashcard' ? 0.8 : 1;
  const nextWords = { ...progress.words };
  const deltas: WordDelta[] = [];

  let correct = 0;
  for (const item of outcomes) {
    const prev = nextWords[item.word.id];
    const before = prev?.mastery ?? 0;
    const after = updateWordMastery(before, item.isCorrect, weight);
    if (item.isCorrect) correct += 1;

    nextWords[item.word.id] = {
      mastery: after,
      correctCount: (prev?.correctCount ?? 0) + (item.isCorrect ? 1 : 0),
      wrongCount: (prev?.wrongCount ?? 0) + (item.isCorrect ? 0 : 1),
      lastPracticedAt: todayStr,
    };

    deltas.push({
      wordId: item.word.id,
      word: item.word.word,
      meaning: item.word.meaning,
      before,
      after,
      delta: after - before,
    });
  }

  const total = Math.max(1, outcomes.length);
  const accuracy = Math.round((correct / total) * 100);
  const xpEarned = Math.max(15, correct * 12 + Math.round(accuracy / 5));

  const nextStreak = computeStreak(progress.lastActiveDate, progress.streakDays, todayStr);
  const nextActivity = {
    ...progress.activityByDate,
    [todayStr]: (progress.activityByDate[todayStr] ?? 0) + 1,
  };

  const sessionRecord = {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    deckId: deck.id,
    deckTitle: deck.title,
    mode,
    correct,
    total: outcomes.length,
    accuracy,
    durationSec,
    xpEarned,
    completedAt: effectiveIso,
  };

  return {
    nextProgress: {
      words: nextWords,
      sessions: [sessionRecord, ...progress.sessions].slice(0, 30),
      activityByDate: nextActivity,
      xp: progress.xp + xpEarned,
      streakDays: nextStreak,
      lastActiveDate: todayStr,
    },
    deltas,
    xpEarned,
    accuracy,
  };
}
