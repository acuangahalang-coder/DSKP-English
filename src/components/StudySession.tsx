import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type {
  Deck,
  MatchTile,
  ProfileProgress,
  StudyMode,
  VocabWord,
  WordDelta,
} from '../types/vocab';
import {
  applySessionOutcome,
  buildJumbleLetters,
  buildMaskedHint,
  buildMatchPairs,
  buildQuizQuestions,
  checkSpellingAnswer,
  shuffleArray,
} from '../utils/studyEngine';
import { speakEnglishWord } from '../utils/storage';
import { ProgressRing } from './ProgressRing';

interface StudySessionProps {
  deck: Deck;
  mode: StudyMode;
  allWordsPool: VocabWord[];
  progress: ProfileProgress;
  onExit: () => void;
  onCompleteSession: (
    nextProgress: ProfileProgress,
    meta: { deckTitle: string; xpEarned: number; accuracy: number }
  ) => void;
}

const MODE_LABELS: Record<StudyMode, string> = {
  flashcard: 'Kad Imbas',
  quiz: 'Kuiz Pantas',
  match: 'Padan Kata',
  spell: 'Eja Perkataan',
  jumble: 'Susun Huruf',
  listen: 'Dengar & Pilih',
};

export function StudySession({
  deck,
  mode,
  allWordsPool,
  progress,
  onExit,
  onCompleteSession,
}: StudySessionProps) {
  const startedAtRef = useRef<number>(Date.now());
  const [sessionSeed, setSessionSeed] = useState(0);

  // Shared progression state
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Array<{ word: VocabWord; isCorrect: boolean }>>([]);
  const [summaryData, setSummaryData] = useState<{
    deltas: WordDelta[];
    xpEarned: number;
    accuracy: number;
    durationSec: number;
    correct: number;
    total: number;
  } | null>(null);

  // Flashcard state
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz & Listen state
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  // Spell state
  const [spellInput, setSpellInput] = useState('');
  const [spellFeedback, setSpellFeedback] = useState<'idle' | 'ok' | 'no'>('idle');
  const [showFullHint, setShowFullHint] = useState(false);

  // Jumble state
  const [jumblePickedIds, setJumblePickedIds] = useState<string[]>([]);
  const [jumbleFeedback, setJumbleFeedback] = useState<'idle' | 'ok' | 'no'>('idle');

  // Match state
  const [matchSelectedTile, setMatchSelectedTile] = useState<MatchTile | null>(null);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);
  const [badPairTileIds, setBadPairTileIds] = useState<string[]>([]);
  const [wrongMatchWordIds, setWrongMatchWordIds] = useState<Set<string>>(new Set());
  const [elapsedMatchSec, setElapsedMatchSec] = useState(0);

  // Prepared decks per mode
  const studyWords = useMemo(() => shuffleArray(deck.words), [deck, sessionSeed]);

  const quizQuestions = useMemo(
    () => buildQuizQuestions(deck.words, allWordsPool),
    [deck, allWordsPool, sessionSeed]
  );

  const matchTiles = useMemo(
    () => buildMatchPairs(deck.words, 6),
    [deck, sessionSeed]
  );

  const matchTotalPairs = useMemo(
    () => new Set(matchTiles.map((t) => t.wordId)).size,
    [matchTiles]
  );

  const currentWord =
    mode === 'quiz' || mode === 'listen'
      ? quizQuestions[index]?.word
      : studyWords[index];

  const currentJumbleLetters = useMemo(() => {
    if (mode !== 'jumble' || !currentWord) return [];
    return buildJumbleLetters(currentWord.word);
  }, [mode, currentWord, sessionSeed]);

  const totalSteps =
    mode === 'match'
      ? matchTotalPairs
      : mode === 'quiz' || mode === 'listen'
      ? quizQuestions.length
      : studyWords.length;

  const completedSteps = mode === 'match' ? matchedWordIds.length : index;
  const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const finishSession = useCallback(
    (finalOutcomes: Array<{ word: VocabWord; isCorrect: boolean }>) => {
      const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      const { nextProgress, deltas, xpEarned, accuracy } = applySessionOutcome(
        progress,
        deck,
        mode,
        finalOutcomes,
        durationSec
      );
      const correct = finalOutcomes.filter((o) => o.isCorrect).length;
      setSummaryData({
        deltas,
        xpEarned,
        accuracy,
        durationSec,
        correct,
        total: finalOutcomes.length,
      });
      onCompleteSession(nextProgress, {
        deckTitle: deck.title,
        xpEarned,
        accuracy,
      });
    },
    [deck, mode, onCompleteSession, progress]
  );

  const resetForNextCard = () => {
    setIsFlipped(false);
    setSelectedOptionId(null);
    setSpellInput('');
    setSpellFeedback('idle');
    setShowFullHint(false);
    setJumblePickedIds([]);
    setJumbleFeedback('idle');
  };

  const advanceWithOutcome = useCallback(
    (word: VocabWord, isCorrect: boolean) => {
      const nextOutcomes = [...outcomes, { word, isCorrect }];
      setOutcomes(nextOutcomes);
      if (index + 1 >= totalSteps) {
        finishSession(nextOutcomes);
      } else {
        setIndex((i) => i + 1);
        resetForNextCard();
      }
    },
    [finishSession, index, outcomes, totalSteps]
  );

  const handleRestart = () => {
    startedAtRef.current = Date.now();
    setIndex(0);
    setOutcomes([]);
    setSummaryData(null);
    setMatchSelectedTile(null);
    setMatchedWordIds([]);
    setBadPairTileIds([]);
    setWrongMatchWordIds(new Set());
    setElapsedMatchSec(0);
    resetForNextCard();
    setSessionSeed((s) => s + 1);
  };

  // Timer for Match mode
  useEffect(() => {
    if (mode !== 'match' || summaryData) return;
    const timer = window.setInterval(() => {
      setElapsedMatchSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, summaryData]);

  // Auto-speak in Listen mode when question changes
  useEffect(() => {
    if (mode === 'listen' && !summaryData && currentWord) {
      speakEnglishWord(currentWord.word);
    }
  }, [mode, index, summaryData, currentWord]);

  // Keyboard shortcuts for Flashcard mode
  useEffect(() => {
    if (summaryData || mode !== 'flashcard' || !currentWord) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === '1') {
        advanceWithOutcome(currentWord, false);
      } else if (e.key === '2') {
        advanceWithOutcome(currentWord, true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advanceWithOutcome, currentWord, mode, summaryData]);

  // Match tile handler
  const handleTileClick = (tile: MatchTile) => {
    if (matchedWordIds.includes(tile.wordId) || badPairTileIds.length > 0) return;

    if (!matchSelectedTile) {
      setMatchSelectedTile(tile);
      if (tile.side === 'en') speakEnglishWord(tile.text);
      return;
    }

    if (matchSelectedTile.tileId === tile.tileId) {
      setMatchSelectedTile(null);
      return;
    }

    if (matchSelectedTile.wordId === tile.wordId && matchSelectedTile.side !== tile.side) {
      const nextMatched = [...matchedWordIds, tile.wordId];
      setMatchedWordIds(nextMatched);
      setMatchSelectedTile(null);

      if (nextMatched.length >= matchTotalPairs) {
        const pairWords = nextMatched
          .map((id) => deck.words.find((w) => w.id === id))
          .filter((w): w is VocabWord => Boolean(w));
        const finalOutcomes = pairWords.map((word) => ({
          word,
          isCorrect: !wrongMatchWordIds.has(word.id),
        }));
        window.setTimeout(() => {
          finishSession(finalOutcomes);
        }, 380);
      }
    } else {
      const pair = [matchSelectedTile.tileId, tile.tileId];
      setBadPairTileIds(pair);
      setWrongMatchWordIds((prev) => {
        const copy = new Set(prev);
        copy.add(matchSelectedTile.wordId);
        copy.add(tile.wordId);
        return copy;
      });
      setMatchSelectedTile(null);
      window.setTimeout(() => setBadPairTileIds([]), 450);
    }
  };

  // Quiz / Listen option handler
  const handleSelectOption = (optionId: string, isCorrect: boolean) => {
    if (selectedOptionId || !currentWord) return;
    setSelectedOptionId(optionId);
    window.setTimeout(() => {
      advanceWithOutcome(currentWord, isCorrect);
    }, 650);
  };

  // Spell submit handler
  const handleSpellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWord || spellFeedback !== 'idle') return;
    const isOk = checkSpellingAnswer(spellInput, currentWord.word);
    setSpellFeedback(isOk ? 'ok' : 'no');
    window.setTimeout(() => {
      advanceWithOutcome(currentWord, isOk);
    }, 850);
  };

  // Jumble submit handler
  const handleJumbleCheck = () => {
    if (!currentWord || jumbleFeedback !== 'idle') return;
    const assembled = jumblePickedIds
      .map((id) => currentJumbleLetters.find((l) => l.id === id)?.char ?? '')
      .join('');
    const target = currentWord.word.replace(/\s+/g, '').toUpperCase();
    const isOk = assembled === target;
    setJumbleFeedback(isOk ? 'ok' : 'no');
    window.setTimeout(() => {
      advanceWithOutcome(currentWord, isOk);
    }, 850);
  };

  // Summary Screen
  if (summaryData) {
    const emoji = summaryData.accuracy >= 80 ? '🏆' : summaryData.accuracy >= 50 ? '🌟' : '💪';
    const headline =
      summaryData.accuracy >= 80
        ? 'Syabas! Penguasaan Hebat!'
        : summaryData.accuracy >= 50
        ? 'Bagus! Teruskan Usaha!'
        : 'Cubaan Baik! Mari Ulang Kaji!';

    return (
      <div className="min-h-screen bg-[var(--bg)] px-4 py-8">
        <div className="mx-auto flex max-w-[540px] flex-col items-center rounded-[28px] border border-[var(--ln)] bg-white p-6 md:p-8 text-center shadow-[var(--sh)]">
          <div className="relative mb-4 grid place-items-center">
            <ProgressRing percent={summaryData.accuracy} size={148} strokeWidth={11} />
            <span className="mt-20 text-2xl" aria-hidden="true">
              {emoji}
            </span>
          </div>

          <h1
            className="font-display text-[26px] font-extrabold"
            style={{
              background: 'var(--g)',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {headline}
          </h1>
          <p className="mt-1 text-[13.5px] font-bold text-[var(--mu)]">
            {deck.title} · {MODE_LABELS[mode]}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2.5 text-[13px] font-extrabold text-[var(--ink)]">
            <span className="rounded-xl bg-[var(--gs)] px-3.5 py-2 text-[var(--gd)] tabular-nums">
              {summaryData.correct}/{summaryData.total} Tepat
            </span>
            <span className="rounded-xl bg-[var(--vs)] px-3.5 py-2 text-[var(--v2)] tabular-nums">
              +{summaryData.xpEarned} XP
            </span>
            <span className="rounded-xl bg-[var(--as)] px-3.5 py-2 text-[var(--ad)] tabular-nums">
              {summaryData.durationSec} saat
            </span>
          </div>

          <div className="mt-5 w-full space-y-1.5 text-left">
            <h2 className="font-display mb-2 text-[14.5px] font-extrabold text-[var(--ink)]">
              Perubahan Penguasaan Kata
            </h2>
            <div className="max-h-[240px] space-y-1.5 overflow-y-auto pr-1">
              {summaryData.deltas.map((d) => (
                <div
                  key={d.wordId}
                  className="flex items-center gap-3 rounded-xl border border-[var(--ln)] bg-[var(--bg)]/60 px-3 py-2 text-[12.5px] font-bold"
                >
                  <span className="text-[var(--ink)]">{d.word}</span>
                  <span className="text-[var(--mu)]">— {d.meaning}</span>
                  <span
                    className={`tabular-nums ml-auto ${
                      d.delta >= 0 ? 'text-[var(--gd)]' : 'text-[var(--rd)]'
                    }`}
                  >
                    {d.delta >= 0 ? `+${d.delta}%` : `${d.delta}%`} ({d.after}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border-[1.5px] border-[var(--l2)] bg-white text-[13.5px] font-extrabold text-[var(--ink)] hover:bg-[var(--vs)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Ulang Kaji</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl text-[13.5px] font-extrabold text-white shadow-[var(--sh)]"
              style={{ background: 'var(--g)' }}
            >
              <span>Kembali</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Study Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--ln)] bg-[#FFF6EC]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] max-w-[840px] items-center gap-3 px-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Keluar sesi belajar"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--ln)] bg-white px-3 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--vs)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <b className="font-display block truncate text-[15px] font-extrabold text-[var(--ink)]">
              {deck.title}
            </b>
            <small className="block text-[11px] font-bold text-[var(--mu)]">
              {MODE_LABELS[mode]} · Tahun {deck.year}
            </small>
          </div>

          <span className="tabular-nums rounded-[10px] bg-[var(--vs)] px-3 py-1 text-xs font-extrabold text-[var(--v2)]">
            {mode === 'match'
              ? `${matchedWordIds.length}/${matchTotalPairs}`
              : `${Math.min(index + 1, totalSteps)}/${totalSteps}`}
          </span>
        </div>

        <div className="mx-auto max-w-[840px] px-4 pb-2.5">
          <div className="h-2 overflow-hidden rounded-full bg-[#EDE4F8]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, background: 'var(--g)' }}
            />
          </div>
        </div>
      </header>

      {/* Study Body */}
      <main className="mx-auto flex w-full max-w-[840px] flex-1 flex-col justify-center px-4 py-6">
        {/* 1. FLASHCARD MODE */}
        {mode === 'flashcard' && currentWord && (
          <div className="mx-auto w-full max-w-[520px]">
            <div className="flashcard-scene">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setIsFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setIsFlipped((f) => !f);
                }}
                aria-label={
                  isFlipped
                    ? `Maksud: ${currentWord.meaning}. Klik untuk pusing ke hadapan.`
                    : `Perkataan: ${currentWord.word}. Klik untuk lihat maksud.`
                }
                className={`flashcard-card h-[290px] w-full cursor-pointer ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front */}
                <div className="flashcard-face flex flex-col items-center justify-center gap-2.5 rounded-[26px] border-2 border-[var(--l2)] bg-white p-6 text-center shadow-[0_24px_50px_-18px_rgb(43_34_96_/_0.28)]">
                  <span className="text-[11px] font-extrabold tracking-widest text-[var(--fa)] uppercase">
                    Bahasa Inggeris
                  </span>
                  <span className="font-display text-[36px] font-extrabold leading-tight text-[var(--ink)]">
                    {currentWord.word}
                  </span>
                  {currentWord.phonetic && (
                    <span className="text-sm font-semibold text-[var(--mu)]">
                      {currentWord.phonetic}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglishWord(currentWord.word);
                    }}
                    aria-label={`Dengar sebutan ${currentWord.word}`}
                    className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--ss)] px-3.5 text-xs font-extrabold text-[var(--sd)]"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>Sebut</span>
                  </button>
                  <span className="mt-2 text-[11.5px] font-bold text-[var(--fa)]">
                    Klik kad atau tekan Ruang (Space) untuk pusing
                  </span>
                </div>

                {/* Back */}
                <div
                  className="flashcard-face flashcard-back flex flex-col items-center justify-center gap-3 rounded-[26px] p-6 text-center text-white shadow-[0_24px_50px_-18px_rgb(43_34_96_/_0.35)]"
                  style={{ background: 'linear-gradient(140deg, #5B3DF0, #A03FE8 55%, #E83A8C)' }}
                >
                  <span className="text-[11px] font-extrabold tracking-widest text-white/75 uppercase">
                    Maksud Bahasa Melayu
                  </span>
                  <span className="font-display text-[34px] font-extrabold leading-tight">
                    {currentWord.meaning}
                  </span>
                  {currentWord.pos && (
                    <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold">
                      {currentWord.pos}
                    </span>
                  )}
                  {currentWord.example && (
                    <p className="max-w-sm text-[13.5px] font-semibold text-white/95">
                      “{currentWord.example}”
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglishWord(currentWord.example || currentWord.word);
                    }}
                    aria-label={`Dengar sebutan ${currentWord.word}`}
                    className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-xl bg-white/20 px-3 text-xs font-extrabold text-white hover:bg-white/30"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dengar Ayat</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => advanceWithOutcome(currentWord, false)}
                className="flex h-[52px] items-center justify-center gap-2 rounded-2xl border-[1.5px] border-[var(--re)]/30 bg-[var(--rs)] text-[14.5px] font-extrabold text-[var(--rd)] transition-transform active:scale-95"
              >
                <XCircle className="h-5 w-5" aria-hidden="true" />
                <span>Belum Ingat</span>
              </button>
              <button
                type="button"
                onClick={() => advanceWithOutcome(currentWord, true)}
                className="flex h-[52px] items-center justify-center gap-2 rounded-2xl border-[1.5px] border-[var(--gr)]/35 bg-[var(--gs)] text-[14.5px] font-extrabold text-[var(--gd)] transition-transform active:scale-95"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Ingat!</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. QUIZ MODE */}
        {mode === 'quiz' && quizQuestions[index] && (
          <div className="mx-auto w-full max-w-[600px]">
            <div className="mb-4 flex flex-col items-center gap-2 rounded-[22px] border-2 border-[var(--l2)] bg-white p-6 text-center shadow-[var(--sh)]">
              <span className="text-xs font-extrabold text-[var(--mu)]">
                Apakah maksud perkataan ini?
              </span>
              <h2 className="font-display text-[32px] font-extrabold text-[var(--ink)]">
                {quizQuestions[index].prompt}
              </h2>
              {quizQuestions[index].subPrompt && (
                <span className="text-sm font-semibold text-[var(--mu)]">
                  {quizQuestions[index].subPrompt}
                </span>
              )}
              <button
                type="button"
                onClick={() => speakEnglishWord(quizQuestions[index].word.word)}
                aria-label={`Dengar sebutan ${quizQuestions[index].word.word}`}
                className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--ss)] px-3.5 text-xs font-extrabold text-[var(--sd)]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Dengar Sebutan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {quizQuestions[index].options.map((opt, idx) => {
                const keyLetter = ['A', 'B', 'C', 'D'][idx];
                const isSelected = selectedOptionId === opt.id;
                const revealCorrect = selectedOptionId !== null && opt.isCorrect;
                const revealWrong = isSelected && !opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={selectedOptionId !== null}
                    onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                    className={`flex min-h-[62px] items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-[14px] font-bold transition-all ${
                      revealCorrect
                        ? 'border-[var(--gr)] bg-[var(--gs)] text-[var(--gd)]'
                        : revealWrong
                        ? 'animate-shake border-[var(--re)] bg-[var(--rs)] text-[var(--rd)]'
                        : selectedOptionId !== null
                        ? 'border-[var(--l2)] bg-white opacity-55'
                        : 'border-[var(--l2)] bg-white text-[var(--ink)] hover:border-[var(--vi)]'
                    }`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
                      {keyLetter}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. MATCH MODE */}
        {mode === 'match' && (
          <div className="mx-auto w-full max-w-[680px]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-extrabold text-[var(--ink)]">
                Padankan perkataan Inggeris dengan maksud Bahasa Melayu
              </span>
              <span className="tabular-nums font-display rounded-xl bg-[var(--vs)] px-3.5 py-1.5 text-base font-extrabold text-[var(--v2)]">
                {elapsedMatchSec}s
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {matchTiles.map((tile) => {
                const isMatched = matchedWordIds.includes(tile.wordId);
                const isSelected = matchSelectedTile?.tileId === tile.tileId;
                const isBad = badPairTileIds.includes(tile.tileId);

                return (
                  <button
                    key={tile.tileId}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleTileClick(tile)}
                    className={`min-h-[76px] rounded-[15px] border-2 p-3 text-center text-[13.5px] font-extrabold transition-all ${
                      isMatched
                        ? 'pointer-events-none scale-90 opacity-0'
                        : isBad
                        ? 'animate-shake border-[var(--re)] bg-[var(--rs)] text-[var(--rd)]'
                        : isSelected
                        ? 'border-[var(--vi)] bg-[var(--vs)] text-[var(--v2)]'
                        : 'border-[var(--l2)] bg-white text-[var(--ink)] hover:border-[#C3B1F7]'
                    }`}
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. SPELL MODE */}
        {mode === 'spell' && currentWord && (
          <div className="mx-auto w-full max-w-[520px]">
            <div className="mb-4 flex flex-col items-center gap-2 rounded-[22px] border-2 border-[var(--l2)] bg-white p-6 text-center shadow-[var(--sh)]">
              <span className="text-xs font-extrabold text-[var(--mu)]">
                Taip ejaan Bahasa Inggeris bagi maksud ini:
              </span>
              <h2 className="font-display text-[30px] font-extrabold text-[var(--ink)]">
                {currentWord.meaning}
              </h2>
              <div className="font-display mt-1 text-[22px] font-extrabold tracking-[0.14em] text-[var(--v2)]">
                {showFullHint ? currentWord.word : buildMaskedHint(currentWord.word)}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishWord(currentWord.word)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--ss)] px-3.5 text-xs font-extrabold text-[var(--sd)]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Sebut</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullHint(true)}
                  className="inline-flex h-9 items-center rounded-xl bg-[var(--as)] px-3.5 text-xs font-extrabold text-[var(--ad)]"
                >
                  Tunjuk Jawapan
                </button>
              </div>
            </div>

            <form onSubmit={handleSpellSubmit} className="flex gap-2.5">
              <input
                type="text"
                value={spellInput}
                onChange={(e) => setSpellInput(e.target.value)}
                disabled={spellFeedback !== 'idle'}
                placeholder="Taip ejaan di sini..."
                aria-label="Input ejaan Bahasa Inggeris"
                autoFocus
                className="h-[52px] flex-1 rounded-2xl border-2 border-[var(--l2)] bg-white px-4 text-center text-base font-extrabold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={spellFeedback !== 'idle' || spellInput.trim().length === 0}
                className="h-[52px] rounded-2xl px-6 text-sm font-extrabold text-white shadow-[var(--sh)] disabled:opacity-50"
                style={{ background: 'var(--g)' }}
              >
                Semak
              </button>
            </form>

            <div className="mt-3 min-h-[24px] text-center text-sm font-extrabold">
              {spellFeedback === 'ok' && (
                <span className="text-[var(--gd)]">Tepat! Ejaan betul: {currentWord.word}</span>
              )}
              {spellFeedback === 'no' && (
                <span className="text-[var(--rd)]">
                  Kurang tepat. Ejaan sebenar: {currentWord.word}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 5. JUMBLE MODE */}
        {mode === 'jumble' && currentWord && (
          <div className="mx-auto w-full max-w-[540px]">
            <div className="mb-4 flex flex-col items-center gap-1.5 rounded-[22px] border-2 border-[var(--l2)] bg-white p-5 text-center shadow-[var(--sh)]">
              <span className="text-xs font-extrabold text-[var(--mu)]">
                Susun huruf menjadi perkataan Inggeris untuk:
              </span>
              <h2 className="font-display text-[28px] font-extrabold text-[var(--ink)]">
                {currentWord.meaning}
              </h2>
              <button
                type="button"
                onClick={() => speakEnglishWord(currentWord.word)}
                className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--ss)] px-3.5 text-xs font-extrabold text-[var(--sd)]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Sebut</span>
              </button>
            </div>

            {/* Answer Tray */}
            <div
              className="mb-4 flex min-h-[62px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--l2)] bg-white/75 p-2.5"
              aria-label="Ruangan jawapan susun huruf"
            >
              {jumblePickedIds.length === 0 ? (
                <span className="text-xs font-bold text-[var(--fa)]">
                  Klik huruf di bawah mengikut urutan yang betul
                </span>
              ) : (
                jumblePickedIds.map((id) => {
                  const letter = currentJumbleLetters.find((l) => l.id === id);
                  if (!letter) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={jumbleFeedback !== 'idle'}
                      onClick={() =>
                        setJumblePickedIds((prev) => prev.filter((item) => item !== id))
                      }
                      className="font-display grid h-11 w-11 place-items-center rounded-[13px] text-[19px] font-extrabold text-white shadow-xs"
                      style={{ background: 'var(--g)' }}
                    >
                      {letter.char}
                    </button>
                  );
                })
              )}
            </div>

            {/* Letter Pool */}
            <div className="mb-4 flex flex-wrap justify-center gap-2">
              {currentJumbleLetters.map((letter) => {
                const used = jumblePickedIds.includes(letter.id);
                return (
                  <button
                    key={letter.id}
                    type="button"
                    disabled={used || jumbleFeedback !== 'idle'}
                    onClick={() => setJumblePickedIds((prev) => [...prev, letter.id])}
                    className={`font-display grid h-11 w-11 place-items-center rounded-[13px] border-2 border-[var(--l2)] bg-white text-[19px] font-extrabold text-[var(--ink)] transition-opacity ${
                      used ? 'pointer-events-none opacity-20' : 'hover:border-[var(--vi)]'
                    }`}
                  >
                    {letter.char}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center gap-2.5">
              <button
                type="button"
                disabled={jumbleFeedback !== 'idle' || jumblePickedIds.length === 0}
                onClick={() => setJumblePickedIds([])}
                className="h-11 rounded-xl border border-[var(--l2)] bg-white px-5 text-xs font-extrabold text-[var(--mu)] disabled:opacity-50"
              >
                Kosongkan
              </button>
              <button
                type="button"
                disabled={
                  jumbleFeedback !== 'idle' ||
                  jumblePickedIds.length < currentJumbleLetters.length
                }
                onClick={handleJumbleCheck}
                className="h-11 rounded-xl px-6 text-sm font-extrabold text-white shadow-[var(--sh)] disabled:opacity-50"
                style={{ background: 'var(--g)' }}
              >
                Semak Susunan
              </button>
            </div>

            <div className="mt-3 min-h-[24px] text-center text-sm font-extrabold">
              {jumbleFeedback === 'ok' && (
                <span className="text-[var(--gd)]">Betul! Jawapan: {currentWord.word}</span>
              )}
              {jumbleFeedback === 'no' && (
                <span className="text-[var(--rd)]">
                  Belum tepat. Perkataan sebenar: {currentWord.word}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 6. LISTEN MODE */}
        {mode === 'listen' && quizQuestions[index] && (
          <div className="mx-auto w-full max-w-[600px]">
            <div className="mb-4 flex flex-col items-center rounded-[22px] border-2 border-[var(--l2)] bg-white p-6 text-center shadow-[var(--sh)]">
              <button
                type="button"
                onClick={() => speakEnglishWord(quizQuestions[index].word.word)}
                aria-label="Dengar sebutan perkataan"
                className="mb-3 grid h-[88px] w-[88px] place-items-center rounded-full text-white shadow-[var(--sh)] transition-transform active:scale-95"
                style={{ background: 'var(--g)' }}
              >
                <Volume2 className="h-10 w-10" aria-hidden="true" />
              </button>
              <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
                Dengar sebutan dan pilih maksud yang tepat
              </h2>
              <p className="mt-0.5 text-xs font-bold text-[var(--mu)]">
                {selectedOptionId
                  ? `Perkataan: ${quizQuestions[index].word.word}`
                  : 'Tekan ikon pembesar suara untuk dengar semula'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {quizQuestions[index].options.map((opt, idx) => {
                const keyLetter = ['A', 'B', 'C', 'D'][idx];
                const isSelected = selectedOptionId === opt.id;
                const revealCorrect = selectedOptionId !== null && opt.isCorrect;
                const revealWrong = isSelected && !opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={selectedOptionId !== null}
                    onClick={() => handleSelectOption(opt.id, opt.isCorrect)}
                    className={`flex min-h-[62px] items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-[14px] font-bold transition-all ${
                      revealCorrect
                        ? 'border-[var(--gr)] bg-[var(--gs)] text-[var(--gd)]'
                        : revealWrong
                        ? 'animate-shake border-[var(--re)] bg-[var(--rs)] text-[var(--rd)]'
                        : selectedOptionId !== null
                        ? 'border-[var(--l2)] bg-white opacity-55'
                        : 'border-[var(--l2)] bg-white text-[var(--ink)] hover:border-[var(--vi)]'
                    }`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
                      {keyLetter}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
