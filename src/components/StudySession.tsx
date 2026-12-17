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
  buildSentenceQuestions,
  checkSpellingAnswer,
  shuffleArray,
} from '../utils/studyEngine';
import { PIXAR_MASCOTS, getWordPixarArtwork, type PixarAsset } from '../utils/pixarArt';
import { hushSpeech, playToneFeedback, speakEnglishWord } from '../utils/storage';
import { PixarIllustration, WordStageShowcase } from './MascotArt';
import { ProgressRing } from './ProgressRing';

interface StudySessionProps {
  deck: Deck;
  mode: StudyMode;
  allWordsPool: VocabWord[];
  progress: ProfileProgress;
  soundEnabled: boolean;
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
  sent: 'Bina Ayat',
};

export function StudySession({
  deck,
  mode,
  allWordsPool,
  progress,
  soundEnabled,
  onExit,
  onCompleteSession,
}: StudySessionProps) {
  const startedAtRef = useRef<number>(Date.now());
  const stepTimerRef = useRef<number | null>(null);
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

  // Instant speaking indicator
  const [isSpeaking, setIsSpeaking] = useState(false);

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
  const [matchCombo, setMatchCombo] = useState(0);
  const [lastMatchedBanner, setLastMatchedBanner] = useState<{
    word: string;
    meaning: string;
    art: PixarAsset;
  } | null>(null);

  // Prepared decks per mode
  const studyWords = useMemo(() => shuffleArray(deck.words), [deck, sessionSeed]);

  const quizQuestions = useMemo(
    () => buildQuizQuestions(deck.words, allWordsPool),
    [deck, allWordsPool, sessionSeed]
  );

  const sentenceQuestions = useMemo(
    () => buildSentenceQuestions(deck, allWordsPool),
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
      : mode === 'sent'
      ? sentenceQuestions[index]?.linkedWord
      : studyWords[index];

  const currentWordArt = useMemo(
    () => (currentWord ? getWordPixarArtwork(currentWord, deck) : null),
    [currentWord, deck]
  );

  const currentJumbleLetters = useMemo(() => {
    if (mode !== 'jumble' || !currentWord) return [];
    return buildJumbleLetters(currentWord.word);
  }, [mode, currentWord, sessionSeed]);

  const totalSteps =
    mode === 'match'
      ? matchTotalPairs
      : mode === 'quiz' || mode === 'listen'
      ? quizQuestions.length
      : mode === 'sent'
      ? sentenceQuestions.length
      : studyWords.length;

  const completedSteps = mode === 'match' ? matchedWordIds.length : index;
  const progressPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const triggerSpeak = useCallback(
    (text: string) => {
      speakEnglishWord(text, soundEnabled, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [soundEnabled]
  );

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
      playToneFeedback('win', soundEnabled);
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
    [deck, mode, onCompleteSession, progress, soundEnabled]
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

  const handleFlipCard = useCallback(() => {
    playToneFeedback('flip', soundEnabled);
    setIsFlipped((f) => !f);
  }, [soundEnabled]);

  const handleRestart = () => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    startedAtRef.current = Date.now();
    setIndex(0);
    setOutcomes([]);
    setSummaryData(null);
    setMatchSelectedTile(null);
    setMatchedWordIds([]);
    setBadPairTileIds([]);
    setWrongMatchWordIds(new Set());
    setElapsedMatchSec(0);
    setMatchCombo(0);
    setLastMatchedBanner(null);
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

  // Stop active speech and pending step timers when leaving study session
  useEffect(() => {
    return () => {
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current);
        stepTimerRef.current = null;
      }
      hushSpeech();
    };
  }, []);

  // Auto-speak in Listen mode when question changes
  useEffect(() => {
    if (mode === 'listen' && !summaryData && currentWord) {
      triggerSpeak(currentWord.word);
    }
  }, [mode, index, summaryData, currentWord, triggerSpeak]);

  // Keyboard shortcuts for Flashcard mode
  useEffect(() => {
    if (summaryData || mode !== 'flashcard' || !currentWord) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlipCard();
      } else if (e.key === '1') {
        playToneFeedback('bad', soundEnabled);
        advanceWithOutcome(currentWord, false);
      } else if (e.key === '2') {
        playToneFeedback('good', soundEnabled);
        advanceWithOutcome(currentWord, true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advanceWithOutcome, currentWord, handleFlipCard, mode, soundEnabled, summaryData]);

  // Match tile handler
  const handleTileClick = (tile: MatchTile) => {
    if (matchedWordIds.includes(tile.wordId) || badPairTileIds.length > 0) return;

    if (!matchSelectedTile) {
      setMatchSelectedTile(tile);
      if (tile.side === 'en') {
        triggerSpeak(tile.text);
      } else {
        playToneFeedback('tap', soundEnabled);
      }
      return;
    }

    if (matchSelectedTile.tileId === tile.tileId) {
      setMatchSelectedTile(null);
      return;
    }

    if (matchSelectedTile.wordId === tile.wordId && matchSelectedTile.side !== tile.side) {
      playToneFeedback('good', soundEnabled);
      const nextMatched = [...matchedWordIds, tile.wordId];
      setMatchedWordIds(nextMatched);
      setMatchSelectedTile(null);
      setMatchCombo((c) => c + 1);

      const pairedWord = deck.words.find((w) => w.id === tile.wordId);
      if (pairedWord) {
        setLastMatchedBanner({
          word: pairedWord.word,
          meaning: pairedWord.meaning,
          art: getWordPixarArtwork(pairedWord, deck),
        });
      }

      if (nextMatched.length >= matchTotalPairs) {
        const pairWords = nextMatched
          .map((id) => deck.words.find((w) => w.id === id))
          .filter((w): w is VocabWord => Boolean(w));
        const finalOutcomes = pairWords.map((word) => ({
          word,
          isCorrect: !wrongMatchWordIds.has(word.id),
        }));
        stepTimerRef.current = window.setTimeout(() => {
          stepTimerRef.current = null;
          finishSession(finalOutcomes);
        }, 380);
      }
    } else {
      playToneFeedback('bad', soundEnabled);
      const pair = [matchSelectedTile.tileId, tile.tileId];
      setBadPairTileIds(pair);
      setMatchCombo(0);
      setWrongMatchWordIds((prev) => {
        const copy = new Set(prev);
        copy.add(matchSelectedTile.wordId);
        copy.add(tile.wordId);
        return copy;
      });
      setMatchSelectedTile(null);
      stepTimerRef.current = window.setTimeout(() => {
        stepTimerRef.current = null;
        setBadPairTileIds([]);
      }, 450);
    }
  };

  // Quiz / Listen option handler
  const handleSelectOption = (optionId: string, isCorrect: boolean) => {
    if (selectedOptionId || !currentWord) return;
    playToneFeedback(isCorrect ? 'good' : 'bad', soundEnabled);
    setSelectedOptionId(optionId);
    stepTimerRef.current = window.setTimeout(() => {
      stepTimerRef.current = null;
      advanceWithOutcome(currentWord, isCorrect);
    }, 600);
  };

  // Spell submit handler
  const handleSpellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWord || spellFeedback !== 'idle') return;
    const isOk = checkSpellingAnswer(spellInput, currentWord.word);
    playToneFeedback(isOk ? 'good' : 'bad', soundEnabled);
    setSpellFeedback(isOk ? 'ok' : 'no');
    stepTimerRef.current = window.setTimeout(() => {
      stepTimerRef.current = null;
      advanceWithOutcome(currentWord, isOk);
    }, 800);
  };

  // Jumble submit handler
  const handleJumbleCheck = () => {
    if (!currentWord || jumbleFeedback !== 'idle') return;
    const assembled = jumblePickedIds
      .map((id) => currentJumbleLetters.find((l) => l.id === id)?.char ?? '')
      .join('');
    const target = currentWord.word.replace(/\s+/g, '').toUpperCase();
    const isOk = assembled === target;
    playToneFeedback(isOk ? 'good' : 'bad', soundEnabled);
    setJumbleFeedback(isOk ? 'ok' : 'no');
    stepTimerRef.current = window.setTimeout(() => {
      stepTimerRef.current = null;
      advanceWithOutcome(currentWord, isOk);
    }, 800);
  };

  // Summary Screen
  if (summaryData) {
    const headline =
      summaryData.accuracy >= 80
        ? 'Syabas! Penguasaan Hebat!'
        : summaryData.accuracy >= 50
        ? 'Bagus! Teruskan Usaha!'
        : 'Cubaan Baik! Mari Ulang Kaji!';
    const summaryMascot =
      summaryData.accuracy >= 50 ? PIXAR_MASCOTS.trophy : PIXAR_MASCOTS.readingKid;

    return (
      <div className="relative z-10 min-h-screen px-4 py-8">
        <div className="mx-auto flex max-w-[540px] flex-col items-center rounded-[30px] bg-white p-6 md:p-8 text-center shadow-[var(--sh2)]">
          <div className="mb-3 flex items-center justify-center gap-4">
            <ProgressRing
              percent={summaryData.accuracy}
              size={138}
              strokeWidth={12}
              accentColor="#7C6FF0"
            />
            <PixarIllustration
              src={summaryMascot.src}
              fallbackSrc={'fallbackSrc' in summaryMascot ? summaryMascot.fallbackSrc : undefined}
              fallbackSvgKey={'fallbackSvgKey' in summaryMascot ? summaryMascot.fallbackSvgKey : undefined}
              alt={summaryMascot.alt}
              fallbackEmoji="🏆"
              eager
              className="h-24 w-24 rounded-[24px] border-2 border-[#EDE9FE] shadow-[var(--sh)]"
            />
          </div>

          <h1 className="font-display text-[26px] font-extrabold text-[var(--ink)]">
            {headline}
          </h1>
          <p className="mt-1 text-[13.5px] font-bold text-[var(--mu)]">
            {deck.title} · {MODE_LABELS[mode]}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2 text-[12.5px] font-extrabold">
            <span className="rounded-full bg-[var(--gs)] px-3.5 py-1.5 text-[var(--gd)] tabular-nums">
              {summaryData.correct}/{summaryData.total} Tepat
            </span>
            <span className="rounded-full bg-[var(--vs)] px-3.5 py-1.5 text-[var(--v2)] tabular-nums">
              +{summaryData.xpEarned} XP
            </span>
            <span className="rounded-full bg-[var(--as)] px-3.5 py-1.5 text-[var(--ad)] tabular-nums">
              {summaryData.durationSec} saat
            </span>
          </div>

          <div className="mt-5 w-full space-y-1.5 text-left">
            <h2 className="font-display mb-2 text-[15px] font-extrabold text-[var(--ink)]">
              Perubahan Penguasaan Kata
            </h2>
            <div className="max-h-[240px] space-y-1.5 overflow-y-auto pr-1">
              {summaryData.deltas.map((d, idx) => {
                const matchedWord = deck.words.find((w) => w.id === d.wordId);
                const wordArt = matchedWord ? getWordPixarArtwork(matchedWord, deck) : null;
                return (
                  <div
                    key={`${d.wordId}-${idx}`}
                    className="flex items-center gap-3 rounded-2xl bg-[var(--s2)] px-3.5 py-2 text-[12.5px] font-bold"
                  >
                    {wordArt && (
                      <PixarIllustration
                        src={wordArt.src}
                        svgKey={wordArt.svgKey}
                        fallbackSrc={wordArt.fallbackSrc}
                        fallbackSvgKey={wordArt.fallbackSvgKey}
                        alt={wordArt.alt}
                        fallbackEmoji={deck.icon}
                        className="h-8 w-8 shrink-0 rounded-xl border border-[var(--ln)]"
                      />
                    )}
                    <span className="text-[var(--ink)]">{d.word}</span>
                    <span className="truncate text-[var(--mu)]">— {d.meaning}</span>
                    <span
                      className={`tabular-nums ml-auto shrink-0 ${
                        d.delta >= 0 ? 'text-[var(--gd)]' : 'text-[var(--rd)]'
                      }`}
                    >
                      {d.delta >= 0 ? `+${d.delta}%` : `${d.delta}%`} ({d.after}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--s2)] text-[13.5px] font-extrabold text-[var(--ink)] shadow-xs hover:bg-[var(--vs)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Ulang Kaji</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full text-[13.5px] font-extrabold text-[var(--pad)] shadow-sm"
              style={{ background: 'var(--gp)' }}
            >
              <span>Kembali</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* Study Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-[#E9E5FA]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[820px] items-center gap-3 px-4">
          <button
            type="button"
            onClick={onExit}
            aria-label="Keluar sesi belajar"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-extrabold text-[var(--ink)] shadow-[var(--sh)] hover:-translate-y-0.5"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <div className="min-w-0 flex-1 text-center">
            <b className="font-display block truncate text-[15.5px] font-extrabold text-[var(--ink)]">
              {deck.title}
            </b>
            <small className="block text-[11px] font-bold text-[var(--mu)]">
              {MODE_LABELS[mode]} · Tahun {deck.year}
            </small>
          </div>

          <span className="tabular-nums font-display rounded-full bg-[var(--nav)] px-3.5 py-1.5 text-xs font-bold text-white">
            {mode === 'match'
              ? `${matchedWordIds.length}/${matchTotalPairs}`
              : `${Math.min(index + 1, totalSteps)}/${totalSteps}`}
          </span>
        </div>

        <div className="mx-auto max-w-[820px] px-4 pb-2.5">
          <div className="h-2.5 overflow-hidden rounded-full bg-white/75">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #FFD3AC, var(--pa2))',
              }}
            />
          </div>
        </div>
      </header>

      {/* Study Body */}
      <main className="mx-auto flex w-full max-w-[820px] flex-1 flex-col justify-center px-4 py-6">
        {/* 1. FLASHCARD / IMBASAN MODE WITH CIRCULAR 3D PIXAR STAGE */}
        {mode === 'flashcard' && currentWord && currentWordArt && (
          <div className="mx-auto w-full max-w-[480px]">
            <WordStageShowcase
              src={currentWordArt.src}
              svgKey={currentWordArt.svgKey}
              fallbackSrc={currentWordArt.fallbackSrc}
              fallbackSvgKey={currentWordArt.fallbackSvgKey}
              alt={currentWordArt.alt}
              fallbackEmoji={deck.icon}
              size="lg"
            />

            <div className="flashcard-scene">
              <div
                role="button"
                tabIndex={0}
                onClick={handleFlipCard}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleFlipCard();
                }}
                aria-label={
                  isFlipped
                    ? `Maksud: ${currentWord.meaning}. Klik untuk pusing ke hadapan.`
                    : `Perkataan: ${currentWord.word}. Klik untuk lihat maksud.`
                }
                className={`flashcard-card h-[232px] sm:h-[246px] w-full cursor-pointer ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front Face: Word + Phonetic + Syllables + Instant Speak */}
                <div className="flashcard-face flex flex-col items-center justify-center gap-2 rounded-[30px] bg-white px-5 py-5 text-center shadow-[var(--sh2)]">
                  <span className="text-[10px] font-extrabold tracking-[0.16em] text-[var(--fa)] uppercase">
                    Bahasa Inggeris
                  </span>
                  <span className="font-display text-[32px] sm:text-[40px] font-extrabold leading-[1.08] text-[var(--ink)]">
                    {currentWord.word}
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {currentWord.phonetic && (
                      <span className="text-[13.5px] font-semibold text-[var(--mu)]">
                        {currentWord.phonetic}
                      </span>
                    )}
                    {currentWord.syllables && (
                      <span className="rounded-full bg-[var(--vs)] px-2.5 py-0.5 text-[12px] font-extrabold text-[var(--v2)]">
                        {currentWord.syllables}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerSpeak(currentWord.word);
                    }}
                    aria-label={`Dengar sebutan ${currentWord.word}`}
                    className={`mt-1 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-all active:scale-95 ${
                      isSpeaking
                        ? 'bg-[var(--vi)] text-white shadow-sm ring-2 ring-[var(--vi)]/35'
                        : 'bg-[var(--ss)] text-[var(--sd)] hover:scale-105'
                    }`}
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>{isSpeaking ? 'Menyebut...' : 'Sebut'}</span>
                  </button>
                  <span className="mt-0.5 text-[10.5px] font-bold text-[var(--fa)]">
                    Klik kad atau tekan Ruang (Space) untuk pusing
                  </span>
                </div>

                {/* Back Face: Malay Meaning + Example Sentence */}
                <div
                  className="flashcard-face flashcard-back flex flex-col items-center justify-center gap-2 rounded-[30px] px-6 py-5 text-center text-white shadow-[var(--sh2)]"
                  style={{ background: 'linear-gradient(140deg, #9C8DF7, #7C6FF0 55%, #6353DA)' }}
                >
                  <span className="text-[10px] font-extrabold tracking-[0.16em] text-white/75 uppercase">
                    Maksud Bahasa Melayu
                  </span>
                  <span className="font-display text-[30px] sm:text-[36px] font-extrabold leading-tight">
                    {currentWord.meaning}
                  </span>
                  {currentWord.pos && (
                    <span className="rounded-full bg-white/22 px-3 py-0.5 text-[11px] font-extrabold">
                      {currentWord.pos}
                    </span>
                  )}
                  {currentWord.example && (
                    <p className="max-w-sm text-[13px] font-semibold italic text-white/95">
                      “{currentWord.example}”
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerSpeak(currentWord.example || currentWord.word);
                    }}
                    aria-label={`Dengar ayat ${currentWord.word}`}
                    className={`mt-1 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-all active:scale-95 ${
                      isSpeaking
                        ? 'bg-white text-[var(--v2)] shadow-sm'
                        : 'bg-white/22 text-white hover:bg-white/32'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isSpeaking ? 'Menyebut...' : 'Dengar Ayat'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  playToneFeedback('bad', soundEnabled);
                  advanceWithOutcome(currentWord, false);
                }}
                className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--rs)] font-display text-[15px] font-bold text-[var(--rd)] shadow-xs transition-transform active:scale-95"
              >
                <XCircle className="h-5 w-5" aria-hidden="true" />
                <span>Belum Ingat</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playToneFeedback('good', soundEnabled);
                  advanceWithOutcome(currentWord, true);
                }}
                className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--gs)] font-display text-[15px] font-bold text-[var(--gd)] shadow-xs transition-transform active:scale-95"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>Ingat!</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. QUIZ MODE */}
        {mode === 'quiz' && quizQuestions[index] && currentWordArt && (
          <div className="mx-auto w-full max-w-[600px]">
            <WordStageShowcase
              src={currentWordArt.src}
              svgKey={currentWordArt.svgKey}
              fallbackSrc={currentWordArt.fallbackSrc}
              fallbackSvgKey={currentWordArt.fallbackSvgKey}
              alt={currentWordArt.alt}
              fallbackEmoji={deck.icon}
              size="md"
            />
            <div className="mb-4 flex flex-col items-center gap-2 rounded-[28px] bg-white p-5 text-center shadow-[var(--sh)]">
              <span className="text-xs font-extrabold text-[var(--mu)]">
                Apakah maksud perkataan ini?
              </span>
              <h2 className="font-display text-[30px] font-extrabold text-[var(--ink)]">
                {quizQuestions[index].prompt}
              </h2>
              {quizQuestions[index].subPrompt && (
                <span className="text-sm font-semibold text-[var(--mu)]">
                  {quizQuestions[index].subPrompt}
                </span>
              )}
              <button
                type="button"
                onClick={() => triggerSpeak(quizQuestions[index].word.word)}
                aria-label={`Dengar sebutan ${quizQuestions[index].word.word}`}
                className={`mt-1 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-all active:scale-95 ${
                  isSpeaking
                    ? 'bg-[var(--vi)] text-white'
                    : 'bg-[var(--ss)] text-[var(--sd)]'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSpeaking ? 'Menyebut...' : 'Dengar Sebutan'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    className={`flex min-h-[66px] items-center gap-3 rounded-[22px] p-4 text-left text-[14px] font-bold shadow-[var(--sh)] transition-all ${
                      revealCorrect
                        ? 'bg-[var(--gs)] text-[var(--gd)] ring-3 ring-[var(--gr)]'
                        : revealWrong
                        ? 'animate-shake bg-[var(--rs)] text-[var(--rd)] ring-3 ring-[var(--re)]'
                        : selectedOptionId !== null
                        ? 'bg-white opacity-55'
                        : 'bg-white text-[var(--ink)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
                      {keyLetter}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. MATCH MODE WITH 3D ARTWORK & COMBO */}
        {mode === 'match' && (
          <div className="mx-auto w-full max-w-[700px]">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[var(--ink)]">
                Padankan perkataan Inggeris dengan maksud Bahasa Melayu
              </span>
              <div className="flex items-center gap-2">
                {matchCombo >= 2 && (
                  <span className="animate-pop-in rounded-full bg-[var(--as)] px-3 py-1 text-xs font-extrabold text-[var(--ad)] shadow-xs">
                    🔥 Kombo ×{matchCombo}
                  </span>
                )}
                <span className="tabular-nums font-display rounded-full bg-[var(--nav)] px-4 py-1 text-base font-bold text-white">
                  {elapsedMatchSec}s
                </span>
              </div>
            </div>

            {lastMatchedBanner && (
              <div className="animate-pop-in mb-3 flex items-center gap-2.5 rounded-2xl bg-[var(--gs)] px-3.5 py-2 text-xs font-extrabold text-[var(--gd)] shadow-xs">
                <PixarIllustration
                  src={lastMatchedBanner.art.src}
                  svgKey={lastMatchedBanner.art.svgKey}
                  fallbackSrc={lastMatchedBanner.art.fallbackSrc}
                  fallbackSvgKey={lastMatchedBanner.art.fallbackSvgKey}
                  alt=""
                  fallbackEmoji={deck.icon}
                  eager
                  className="h-8 w-8 shrink-0 rounded-xl border border-white"
                />
                <span>
                  Tepat! <strong className="text-[var(--ink)]">{lastMatchedBanner.word}</strong> = {lastMatchedBanner.meaning}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {matchTiles.map((tile) => {
                const isMatched = matchedWordIds.includes(tile.wordId);
                const isSelected = matchSelectedTile?.tileId === tile.tileId;
                const isBad = badPairTileIds.includes(tile.tileId);
                const tileWord = tile.side === 'en' ? deck.words.find((w) => w.id === tile.wordId) : undefined;
                const tileArt = tileWord ? getWordPixarArtwork(tileWord, deck) : null;

                return (
                  <button
                    key={tile.tileId}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleTileClick(tile)}
                    className={`flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-[20px] p-2.5 text-center text-[13.5px] font-extrabold shadow-[var(--sh)] transition-all ${
                      isMatched
                        ? 'pointer-events-none scale-90 opacity-0'
                        : isBad
                        ? 'animate-shake bg-[var(--rs)] text-[var(--rd)] ring-3 ring-[var(--re)]'
                        : isSelected
                        ? 'bg-[var(--vs)] text-[var(--v2)] ring-3 ring-[var(--vi)]'
                        : 'bg-white text-[var(--ink)] hover:-translate-y-0.5'
                    }`}
                  >
                    {tileArt ? (
                      <PixarIllustration
                        src={tileArt.src}
                        svgKey={tileArt.svgKey}
                        fallbackSrc={tileArt.fallbackSrc}
                        fallbackSvgKey={tileArt.fallbackSvgKey}
                        alt=""
                        fallbackEmoji={deck.icon}
                        eager
                        className="h-11 w-11 shrink-0 rounded-xl"
                      />
                    ) : (
                      <span className="rounded-full bg-[var(--s2)] px-2 py-0.5 text-[9.5px] font-extrabold tracking-wider text-[var(--fa)] uppercase">
                        Maksud BM
                      </span>
                    )}
                    <span className="leading-tight">{tile.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. SPELL MODE */}
        {mode === 'spell' && currentWord && currentWordArt && (
          <div className="mx-auto w-full max-w-[520px]">
            <WordStageShowcase
              src={currentWordArt.src}
              svgKey={currentWordArt.svgKey}
              fallbackSrc={currentWordArt.fallbackSrc}
              fallbackSvgKey={currentWordArt.fallbackSvgKey}
              alt={currentWordArt.alt}
              fallbackEmoji={deck.icon}
              size="md"
            />
            <div className="mb-4 flex flex-col items-center gap-2 rounded-[28px] bg-white p-5 text-center shadow-[var(--sh)]">
              <span className="text-xs font-extrabold text-[var(--mu)]">
                Taip ejaan Bahasa Inggeris bagi maksud ini:
              </span>
              <h2 className="font-display text-[28px] font-extrabold text-[var(--ink)]">
                {currentWord.meaning}
              </h2>
              <div className="font-display mt-1 text-[22px] font-extrabold tracking-[0.16em] text-[var(--v2)]">
                {showFullHint ? currentWord.word : buildMaskedHint(currentWord.word)}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => triggerSpeak(currentWord.word)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-all active:scale-95 ${
                    isSpeaking
                      ? 'bg-[var(--vi)] text-white'
                      : 'bg-[var(--ss)] text-[var(--sd)]'
                  }`}
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isSpeaking ? 'Menyebut...' : 'Sebut'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullHint(true)}
                  className="inline-flex h-9 items-center rounded-full bg-[var(--as)] px-4 text-xs font-extrabold text-[var(--ad)]"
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
                className="h-[54px] flex-1 rounded-full bg-white px-5 text-center text-base font-extrabold text-[var(--ink)] shadow-[var(--sh)] focus:ring-2 focus:ring-[var(--vi)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={spellFeedback !== 'idle' || spellInput.trim().length === 0}
                className="h-[54px] rounded-full px-6 font-display text-[15px] font-bold text-[var(--pad)] shadow-sm disabled:opacity-50"
                style={{ background: 'var(--gp)' }}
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
        {mode === 'jumble' && currentWord && currentWordArt && (
          <div className="mx-auto w-full max-w-[540px]">
            <WordStageShowcase
              src={currentWordArt.src}
              svgKey={currentWordArt.svgKey}
              fallbackSrc={currentWordArt.fallbackSrc}
              fallbackSvgKey={currentWordArt.fallbackSvgKey}
              alt={currentWordArt.alt}
              fallbackEmoji={deck.icon}
              size="md"
            />
            <div className="mb-4 flex flex-col items-center gap-1.5 rounded-[28px] bg-white p-5 text-center shadow-[var(--sh)]">
              <span className="text-xs font-extrabold text-[var(--mu)]">
                Susun huruf menjadi perkataan Inggeris untuk:
              </span>
              <h2 className="font-display text-[28px] font-extrabold text-[var(--ink)]">
                {currentWord.meaning}
              </h2>
              <button
                type="button"
                onClick={() => triggerSpeak(currentWord.word)}
                className={`mt-1 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-all active:scale-95 ${
                  isSpeaking
                    ? 'bg-[var(--vi)] text-white'
                    : 'bg-[var(--ss)] text-[var(--sd)]'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSpeaking ? 'Menyebut...' : 'Sebut'}</span>
              </button>
            </div>

            {/* Answer Tray */}
            <div
              className="mb-4 flex min-h-[62px] flex-wrap items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-[var(--l2)] bg-white/70 p-2.5"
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
                      className="font-display grid h-11 w-11 place-items-center rounded-[16px] text-[19px] font-extrabold text-white shadow-xs"
                      style={{ background: 'linear-gradient(140deg, #8E7FF5, var(--v2))' }}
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
                    className={`font-display grid h-11 w-11 place-items-center rounded-[16px] bg-white text-[19px] font-extrabold text-[var(--ink)] shadow-[var(--sh)] transition-all ${
                      used ? 'pointer-events-none opacity-20' : 'hover:-translate-y-0.5'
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
                className="h-11 rounded-full bg-white px-5 text-xs font-extrabold text-[var(--mu)] shadow-[var(--sh)] disabled:opacity-50"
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
                className="h-11 rounded-full px-6 font-display text-[14px] font-bold text-[var(--pad)] shadow-sm disabled:opacity-50"
                style={{ background: 'var(--gp)' }}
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
            {selectedOptionId && currentWordArt && (
              <WordStageShowcase
                src={currentWordArt.src}
                svgKey={currentWordArt.svgKey}
                fallbackSrc={currentWordArt.fallbackSrc}
                fallbackSvgKey={currentWordArt.fallbackSvgKey}
                alt={currentWordArt.alt}
                fallbackEmoji={deck.icon}
                size="md"
              />
            )}
            <div className="mb-4 flex flex-col items-center rounded-[28px] bg-white p-6 text-center shadow-[var(--sh)]">
              <button
                type="button"
                onClick={() => triggerSpeak(quizQuestions[index].word.word)}
                aria-label="Dengar sebutan perkataan"
                className={`mb-3 grid h-24 w-24 place-items-center rounded-full text-white shadow-[var(--sh2)] transition-transform hover:scale-105 active:scale-95 ${
                  isSpeaking ? 'ring-4 ring-[var(--vi)]/35' : ''
                }`}
                style={{ background: 'linear-gradient(140deg, #8E7FF5, var(--v2))' }}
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    className={`flex min-h-[66px] items-center gap-3 rounded-[22px] p-4 text-left text-[14px] font-bold shadow-[var(--sh)] transition-all ${
                      revealCorrect
                        ? 'bg-[var(--gs)] text-[var(--gd)] ring-3 ring-[var(--gr)]'
                        : revealWrong
                        ? 'animate-shake bg-[var(--rs)] text-[var(--rd)] ring-3 ring-[var(--re)]'
                        : selectedOptionId !== null
                        ? 'bg-white opacity-55'
                        : 'bg-white text-[var(--ink)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
                      {keyLetter}
                    </span>
                    <span className="flex-1">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. BINA AYAT (SENTENCE) MODE */}
        {mode === 'sent' && sentenceQuestions[index] && currentWordArt && (
          <div className="mx-auto w-full max-w-[600px]">
            <WordStageShowcase
              src={currentWordArt.src}
              svgKey={currentWordArt.svgKey}
              fallbackSrc={currentWordArt.fallbackSrc}
              fallbackSvgKey={currentWordArt.fallbackSvgKey}
              alt={currentWordArt.alt}
              fallbackEmoji={deck.icon}
              size="md"
            />
            <div className="mb-4 flex flex-col items-center gap-2 rounded-[28px] bg-white p-5 text-center shadow-[var(--sh)]">
              <span className="rounded-full bg-[var(--vs)] px-3 py-0.5 text-[11px] font-extrabold text-[var(--v2)]">
                🧱 Lengkapkan Ayat · {sentenceQuestions[index].topic}
              </span>
              <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold leading-snug text-[var(--ink)]">
                {sentenceQuestions[index].prompt.split('___').map((part, i, arr) => (
                  <span key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span className="mx-1 inline-block rounded-xl border-b-[3px] border-[var(--vi)] bg-[var(--vs)] px-3 py-0.5 text-[var(--v2)]">
                        {selectedOptionId ?? '???'}
                      </span>
                    )}
                  </span>
                ))}
              </h2>
              <span className="text-xs font-bold text-[var(--mu)]">
                {sentenceQuestions[index].hint}
              </span>
              <button
                type="button"
                onClick={() =>
                  triggerSpeak(
                    sentenceQuestions[index].prompt.replace(
                      '___',
                      selectedOptionId ?? sentenceQuestions[index].correctAnswer
                    )
                  )
                }
                aria-label="Dengar bacaan ayat penuh"
                className={`mt-1 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-all active:scale-95 ${
                  isSpeaking
                    ? 'bg-[var(--vi)] text-white'
                    : 'bg-[var(--ss)] text-[var(--sd)]'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSpeaking ? 'Menyebut...' : 'Dengar Ayat'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {sentenceQuestions[index].options.map((optionText, idx) => {
                const keyLetter = ['A', 'B', 'C', 'D'][idx];
                const isCorrect = optionText === sentenceQuestions[index].correctAnswer;
                const isSelected = selectedOptionId === optionText;
                const revealCorrect = selectedOptionId !== null && isCorrect;
                const revealWrong = isSelected && !isCorrect;

                return (
                  <button
                    key={`${optionText}-${idx}`}
                    type="button"
                    disabled={selectedOptionId !== null}
                    onClick={() => handleSelectOption(optionText, isCorrect)}
                    className={`flex min-h-[66px] items-center gap-3 rounded-[22px] p-4 text-left text-[14px] font-bold shadow-[var(--sh)] transition-all ${
                      revealCorrect
                        ? 'bg-[var(--gs)] text-[var(--gd)] ring-3 ring-[var(--gr)]'
                        : revealWrong
                        ? 'animate-shake bg-[var(--rs)] text-[var(--rd)] ring-3 ring-[var(--re)]'
                        : selectedOptionId !== null
                        ? 'bg-white opacity-55'
                        : 'bg-white text-[var(--ink)] hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--vs)] text-xs font-extrabold text-[var(--v2)]">
                      {keyLetter}
                    </span>
                    <span className="flex-1">{optionText}</span>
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
