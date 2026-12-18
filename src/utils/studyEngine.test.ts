import test from 'node:test';
import assert from 'node:assert/strict';
import { DSKP_DECKS, createEmptyProgress, createSeedProgress } from '../data/dskpDecks';
import { EXTRA_DSKP_DECKS, SUPER_MINDS_DECKS } from '../data/superMindsDecks';
import {
  applySessionOutcome,
  buildJumbleLetters,
  buildMaskedHint,
  buildMatchPairs,
  buildQuizQuestions,
  buildSentenceQuestions,
  checkSpellingAnswer,
  computeStreak,
  filterAndSortDecks,
  getDeckStats,
  getHeatmapDays,
  getLocalDateKey,
  getOverallStats,
  getStreakMilestoneStatus,
  getWeakWords,
  getYearMasteryBreakdown,
  updateWordMastery,
  validateDeckDraft,
} from './studyEngine';

test('DSKP curriculum covers Tahun 1 to 6 with valid words', () => {
  const years = new Set(DSKP_DECKS.map((d) => d.year));
  assert.deepEqual([...years].sort(), [1, 2, 3, 4, 5, 6]);
  for (const deck of DSKP_DECKS) {
    assert.ok(deck.words.length >= 8, `Deck ${deck.id} should have at least 8 words`);
  }
});

test('updateWordMastery bounds between 0 and 100', () => {
  assert.equal(updateWordMastery(0, true), 35);
  assert.equal(updateWordMastery(80, true), 100);
  assert.equal(updateWordMastery(10, false), 0);
  assert.equal(updateWordMastery(50, false), 30);
});

test('getDeckStats computes mastered count, percent, and status accurately', () => {
  const deck = DSKP_DECKS[0];
  const progress = createEmptyProgress();
  assert.equal(getDeckStats(deck, progress).status, 'not_started');
  assert.equal(getDeckStats(deck, progress).percent, 0);

  progress.words[deck.words[0].id] = {
    mastery: 100,
    correctCount: 3,
    wrongCount: 0,
    lastPracticedAt: '2026-12-15',
  };
  const mid = getDeckStats(deck, progress);
  assert.equal(mid.status, 'in_progress');
  assert.equal(mid.mastered, 1);

  for (const w of deck.words) {
    progress.words[w.id] = {
      mastery: 90,
      correctCount: 3,
      wrongCount: 0,
      lastPracticedAt: '2026-12-15',
    };
  }
  const done = getDeckStats(deck, progress);
  assert.equal(done.status, 'mastered');
  assert.equal(done.percent, 90);
});

test('buildQuizQuestions produces 4 distinct options with 1 correct answer', () => {
  const deck = DSKP_DECKS[0];
  const allWords = DSKP_DECKS.flatMap((d) => d.words);
  const questions = buildQuizQuestions(deck.words, allWords, () => 0.42);
  assert.equal(questions.length, deck.words.length);
  for (const q of questions) {
    assert.equal(q.options.length, 4);
    assert.equal(q.options.filter((o) => o.isCorrect).length, 1);
    const labels = new Set(q.options.map((o) => o.label));
    assert.equal(labels.size, 4);
  }
});

test('buildSentenceQuestions shuffles Super Minds options, matches distinct words, and validates all 68 decks', () => {
  const allDecks = [...DSKP_DECKS, ...EXTRA_DSKP_DECKS, ...SUPER_MINDS_DECKS];
  const allWords = allDecks.flatMap((d) => d.words);

  const sm1AtSchool = SUPER_MINDS_DECKS.find((d) => d.id === 'sm1-1')!;
  const sm1Qs = buildSentenceQuestions(sm1AtSchool, allWords, () => 0.13);
  assert.equal(new Set(sm1Qs.map((q) => q.linkedWord.id)).size, sm1Qs.length);
  const pencilQ = sm1Qs.find((q) => q.correctAnswer === 'pencil')!;
  assert.equal(pencilQ.linkedWord.word, 'pencil');

  const smDeck = SUPER_MINDS_DECKS.find((d) => d.id === 'sm2-0')!;
  const smQs = buildSentenceQuestions(smDeck, allWords, () => 0.13);
  assert.equal(smQs.length, 4);
  assert.equal(new Set(smQs.map((q) => q.linkedWord.id)).size, 4);
  for (const q of smQs) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctAnswer));
    assert.ok(q.prompt.includes('___'));
    assert.ok(q.linkedWord.word.length > 0);
  }

  assert.equal(allDecks.length, 68);

  const enrichedChecks: Array<{ id: string; year: number; expectedWords: string[] }> = [
    { id: 'dskp-s1', year: 1, expectedWords: ['sister', 'brother', 'grandmother', 'grandfather', 'nose', 'ear', 'mouth', 'foot'] },
    { id: 'sm1-2', year: 1, expectedWords: ['teddy bear', 'doll', 'toy car', 'circle', 'square', 'triangle', 'star', 'rectangle'] },
    { id: 'sm1-4', year: 1, expectedWords: ['orange', 'grapes', 'watermelon', 'mango'] },
    { id: 'sm2-2', year: 2, expectedWords: ['hat', 'socks', 'dress'] },
    { id: 'sm2-4', year: 2, expectedWords: ['water'] },
    { id: 'sm3-5', year: 3, expectedWords: ['bicycle', 'aeroplane'] },
  ];
  for (const check of enrichedChecks) {
    const targetDeck = allDecks.find((d) => d.id === check.id);
    assert.ok(targetDeck, `Missing enriched deck ${check.id}`);
    assert.equal(targetDeck.year, check.year, `Expected deck ${check.id} to match Tahun ${check.year}`);
    assert.ok((targetDeck.sentenceQuestions?.length ?? 0) >= 5, `Expected enriched sentenceQuestions in ${check.id}`);
    const wordSet = new Set(targetDeck.words.map((w) => w.word.toLowerCase()));
    for (const term of check.expectedWords) {
      assert.ok(wordSet.has(term), `Missing "${term}" in ${check.id}`);
    }
  }

  for (const deck of allDecks) {
    const seenWords = new Set<string>();
    const seenMeanings = new Set<string>();
    for (const w of deck.words) {
      const lw = w.word.trim().toLowerCase();
      const lm = w.meaning.trim().toLowerCase();
      assert.ok(!seenWords.has(lw), `Duplicate English word "${w.word}" in ${deck.id}`);
      assert.ok(!seenMeanings.has(lm), `Duplicate Malay meaning "${w.meaning}" in ${deck.id}`);
      seenWords.add(lw);
      seenMeanings.add(lm);
    }

    const quizQs = buildQuizQuestions(deck.words, allWords, () => 0.42);
    for (const qq of quizQs) {
      assert.equal(qq.options.length, 4, `Expected 4 quiz options in ${deck.id}`);
      assert.equal(
        new Set(qq.options.map((o) => o.label.trim().toLowerCase())).size,
        4,
        `Expected 4 unique quiz option meanings for ${deck.id}:${qq.word.word}`
      );
      assert.equal(qq.options.filter((o) => o.isCorrect).length, 1);
    }

    const qs = buildSentenceQuestions(deck, allWords, () => 0.57);
    assert.ok(qs.length > 0, `Expected sentence questions for ${deck.id}`);
    for (const q of qs) {
      assert.equal(q.options.length, 4, `Expected 4 options in ${deck.id}`);
      assert.equal(new Set(q.options).size, 4, `Expected unique options in ${deck.id}`);
      assert.ok(q.options.includes(q.correctAnswer), `Expected correctAnswer in options for ${deck.id}`);
      assert.ok(q.prompt.includes('___'), `Expected ___ blank in ${deck.id}`);
    }
  }
});

test('buildMatchPairs pairs English and Malay tiles cleanly', () => {
  const deck = DSKP_DECKS[1];
  const tiles = buildMatchPairs(deck.words, 6, () => 0.3);
  assert.equal(tiles.length, 12);
  const byWord = new Map<string, number>();
  for (const t of tiles) {
    byWord.set(t.wordId, (byWord.get(t.wordId) ?? 0) + 1);
  }
  assert.equal(byWord.size, 6);
  for (const count of byWord.values()) {
    assert.equal(count, 2);
  }
});

test('checkSpellingAnswer normalizes case and whitespace', () => {
  assert.equal(checkSpellingAnswer('  Pencil Case ', 'pencil case'), true);
  assert.equal(checkSpellingAnswer('pencel', 'pencil'), false);
});

test('buildMaskedHint reveals outer letters and hides interior letters', () => {
  assert.equal(buildMaskedHint('pencil'), 'p _ _ _ _ l');
  assert.equal(buildMaskedHint('desk'), 'd _ _ k');
});

test('buildJumbleLetters scrambles letters and preserves multiset', () => {
  const letters = buildJumbleLetters('frog', () => 0.2);
  assert.equal(letters.length, 4);
  assert.deepEqual(
    letters.map((l) => l.char).sort(),
    ['F', 'G', 'O', 'R']
  );
  assert.notEqual(letters.map((l) => l.char).join(''), 'FROG');
});

test('computeStreak increments on consecutive day and resets after gap', () => {
  assert.equal(computeStreak(null, 0, '2026-12-16'), 1);
  assert.equal(computeStreak('2026-12-16', 4, '2026-12-16'), 4);
  assert.equal(computeStreak('2026-12-15', 4, '2026-12-16'), 5);
  assert.equal(computeStreak('2026-12-10', 4, '2026-12-16'), 1);
});

test('getStreakMilestoneStatus tracks unlocked milestones and remaining days', () => {
  const s3 = getStreakMilestoneStatus(3);
  assert.equal(s3.unlockedMilestones.length, 1);
  assert.equal(s3.currentMilestone?.days, 3);
  assert.equal(s3.nextMilestone?.days, 7);
  assert.equal(s3.remainingDays, 4);

  const s60 = getStreakMilestoneStatus(65);
  assert.equal(s60.unlockedMilestones.length, 5);
  assert.equal(s60.nextMilestone, null);
  assert.equal(s60.progressPercent, 100);

  const key = getLocalDateKey(new Date(2026, 11, 16));
  assert.equal(key, '2026-12-16');
});

test('applySessionOutcome updates mastery, XP, streak, and session history including sent mode', () => {
  const deck = DSKP_DECKS[0];
  const progress = createEmptyProgress();
  const outcomes = [
    { word: deck.words[0], isCorrect: true },
    { word: deck.words[1], isCorrect: false },
  ];
  const { nextProgress, deltas, xpEarned, accuracy } = applySessionOutcome(
    progress,
    deck,
    'sent',
    outcomes,
    42,
    '2026-12-16T10:00:00.000Z'
  );
  assert.equal(accuracy, 50);
  assert.ok(xpEarned >= 15);
  assert.equal(nextProgress.sessions.length, 1);
  assert.equal(nextProgress.sessions[0].mode, 'sent');
  assert.equal(nextProgress.streakDays, 1);
  assert.equal(nextProgress.activityByDate['2026-12-16'], 1);
  assert.equal(deltas[0].after, 35);
  assert.equal(deltas[1].after, 0);
});

test('filterAndSortDecks filters by year, query, status, and curriculum', () => {
  const progress = createEmptyProgress();
  const allBuiltIn = [...DSKP_DECKS, ...EXTRA_DSKP_DECKS, ...SUPER_MINDS_DECKS];

  const dskpOnly = filterAndSortDecks(allBuiltIn, progress, {
    year: 'all',
    curriculum: 'DSKP',
    query: '',
    status: 'all',
    sort: 'year_asc',
  });
  assert.equal(dskpOnly.length, 18);

  const smOnly = filterAndSortDecks(allBuiltIn, progress, {
    year: 'all',
    curriculum: 'Super Minds',
    query: '',
    status: 'all',
    sort: 'year_asc',
  });
  assert.equal(smOnly.length, 50);

  const y3 = filterAndSortDecks(DSKP_DECKS, progress, {
    year: 3,
    query: '',
    status: 'all',
    sort: 'year_asc',
  });
  assert.ok(y3.every((d) => d.year === 3));

  const searched = filterAndSortDecks(DSKP_DECKS, progress, {
    year: 'all',
    query: 'dinosaur',
    status: 'all',
    sort: 'year_asc',
  });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'y4-amazing');
});

test('analytics helpers compute year breakdown, weak words, and heatmap', () => {
  const progress = createEmptyProgress();
  progress.words['y1c-1'] = {
    mastery: 30,
    correctCount: 1,
    wrongCount: 2,
    lastPracticedAt: '2026-12-16',
  };
  const breakdown = getYearMasteryBreakdown(DSKP_DECKS, progress);
  assert.equal(breakdown.length, 6);
  assert.ok(breakdown[0].percent > 0);

  const weak = getWeakWords(DSKP_DECKS, progress);
  assert.equal(weak[0].word.id, 'y1c-1');

  const overall = getOverallStats(DSKP_DECKS, progress);
  assert.equal(overall.totalDecks, DSKP_DECKS.length);

  const heat = getHeatmapDays({ '2026-12-16': 3 }, 14, new Date('2026-12-16T00:00:00Z'));
  assert.equal(heat.length, 14);
  assert.equal(heat[13].count, 3);
});

test('validateDeckDraft rejects missing title or < 2 valid words', () => {
  assert.equal(
    validateDeckDraft({ title: 'A', words: [{ word: 'cat', meaning: 'kucing' }] }).valid,
    false
  );
  assert.equal(
    validateDeckDraft({
      title: 'Haiwan',
      words: [
        { word: 'cat', meaning: 'kucing' },
        { word: 'dog', meaning: 'anjing' },
      ],
    }).valid,
    true
  );
});

test('seed progress and heatmap align on local date keys and preserve active streak', () => {
  const seed = createSeedProgress()['p-aisyah'];
  const todayKey = getLocalDateKey();
  assert.equal(seed.lastActiveDate, todayKey);
  const heat = getHeatmapDays(seed.activityByDate, 14, new Date());
  assert.equal(heat[13].date, todayKey);
  assert.equal(heat[13].count, seed.activityByDate[todayKey]);

  const { nextProgress } = applySessionOutcome(
    seed,
    DSKP_DECKS[0],
    'flashcard',
    [{ word: DSKP_DECKS[0].words[0], isCorrect: true }],
    10
  );
  assert.equal(nextProgress.streakDays, seed.streakDays);
  assert.equal(nextProgress.activityByDate[todayKey], seed.activityByDate[todayKey] + 1);
});
