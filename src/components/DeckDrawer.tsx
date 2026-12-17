import { useEffect, useState } from 'react';
import { Pencil, Trash2, Volume2, X } from 'lucide-react';
import type { Deck, ProfileProgress, StudyMode } from '../types/vocab';
import { getDeckStats } from '../utils/studyEngine';
import { getDeckPixarArtwork, getWordPixarArtwork } from '../utils/pixarArt';
import { hushSpeech, speakEnglishWord } from '../utils/storage';
import { PixarIllustration } from './MascotArt';
import { ProgressRing } from './ProgressRing';

interface DeckDrawerProps {
  deck: Deck | null;
  progress: ProfileProgress;
  soundEnabled: boolean;
  onClose: () => void;
  onStartMode: (deck: Deck, mode: StudyMode) => void;
  onEditCustomDeck: (deck: Deck) => void;
  onDeleteCustomDeck: (deck: Deck) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

const STUDY_MODES: Array<{
  id: StudyMode;
  icon: string;
  title: string;
  desc: string;
  bg: string;
}> = [
  { id: 'flashcard', icon: '🃏', title: 'Kad Imbas', desc: 'Imbas & pusing kad', bg: '#EFEBFD' },
  { id: 'quiz', icon: '🎯', title: 'Kuiz Pantas', desc: 'Pilih maksud tepat', bg: '#FFE9F0' },
  { id: 'match', icon: '🧩', title: 'Padan Kata', desc: 'Cari pasangan sepadan', bg: '#E1F7EF' },
  { id: 'spell', icon: '✏️', title: 'Eja Perkataan', desc: 'Taip ejaan Inggeris', bg: '#FFF0E1' },
  { id: 'listen', icon: '🎧', title: 'Dengar & Pilih', desc: 'Latihan sebutan audio', bg: '#E6F3FE' },
  { id: 'jumble', icon: '🔤', title: 'Susun Huruf', desc: 'Susun huruf bercampur', bg: '#FFF5DF' },
  { id: 'sent', icon: '🧱', title: 'Bina Ayat', desc: 'Lengkapkan ayat & tatabahasa', bg: '#E1F7EF' },
];

export function DeckDrawer({
  deck,
  progress,
  soundEnabled,
  onClose,
  onStartMode,
  onEditCustomDeck,
  onDeleteCustomDeck,
  onNotify,
}: DeckDrawerProps) {
  const [speakingWordId, setSpeakingWordId] = useState<string | null>(null);

  useEffect(() => {
    setSpeakingWordId(null);
    if (!deck) {
      hushSpeech();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      hushSpeech();
    };
  }, [deck, onClose]);

  if (!deck) return null;

  const stats = getDeckStats(deck, progress);
  const deckArt = getDeckPixarArtwork(deck.id, deck.year, deck.title);

  const handleSpeakRow = (wordId: string, text: string) => {
    if (!soundEnabled) {
      onNotify?.('Audio sebutan sedang dibisukan. Tekan ikon bunyi di atas untuk aktifkan.', 'info');
      return;
    }
    speakEnglishWord(text, soundEnabled, {
      onStart: () => setSpeakingWordId(wordId),
      onEnd: () => setSpeakingWordId((prev) => (prev === wordId ? null : prev)),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#2A2A45]/42 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Maklumat dek ${deck.title}`}
        className="animate-drawer-in relative z-10 flex h-full w-full max-w-[440px] flex-col bg-gradient-to-b from-[#F3EEFF] to-[#E9E5FA] shadow-[-18px_0_50px_-18px_rgb(42_42_69_/_0.5)]"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[var(--ln)] bg-white/75 px-4 py-3.5 backdrop-blur-md">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] text-xl shadow-xs"
            style={{ backgroundColor: `${deck.accent}24` }}
          >
            {deck.icon}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display truncate text-[16.5px] font-extrabold text-[var(--ink)]">
              {deck.title}
            </h2>
            <p className="text-[11.5px] font-bold text-[var(--mu)]">
              Tahun {deck.year} · {deck.cefrLevel} · {stats.mastered}/{stats.total} dikuasai
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel dek"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[var(--mu)] shadow-[var(--sh)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {/* Overview Card with 3D Pixar Illustration */}
          <div className="overflow-hidden rounded-[24px] bg-white p-3.5 shadow-[var(--sh)]">
            <PixarIllustration
              src={deckArt.src}
              svgKey={deckArt.svgKey}
              fallbackSrc={deckArt.fallbackSrc}
              fallbackSvgKey={deckArt.fallbackSvgKey}
              alt={deckArt.alt}
              fallbackEmoji={deck.icon}
              eager
              className="mb-3 h-[148px] w-full rounded-[18px]"
            />
            <div className="flex items-center gap-3.5 px-1">
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold leading-relaxed text-[var(--mu)]">
                  {deck.description}
                </p>
                <span className="mt-2 inline-flex h-6 items-center rounded-full bg-[var(--vs)] px-3 text-[11px] font-extrabold text-[var(--v2)]">
                  {deck.theme}
                </span>
              </div>
              <ProgressRing percent={stats.percent} size={56} accentColor={deck.accent} />
            </div>
          </div>

          {deck.isCustom && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onEditCustomDeck(deck)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-white text-xs font-extrabold text-[var(--ink)] shadow-[var(--sh)] hover:bg-[var(--vs)]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sunting Dek</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteCustomDeck(deck)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[var(--rs)] px-4 text-xs font-extrabold text-[var(--rd)] hover:brightness-95"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Padam</span>
              </button>
            </div>
          )}

          {/* Study Mode Grid */}
          <div>
            <h3 className="font-display mb-2.5 text-[16px] font-extrabold text-[var(--ink)]">
              Pilih Mod Belajar
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {STUDY_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onStartMode(deck, mode.id)}
                  className="flex flex-col items-start gap-1 rounded-[20px] bg-white p-3.5 text-left shadow-[var(--sh)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
                >
                  <span
                    className="grid h-9 w-9 place-items-center rounded-[13px] text-lg"
                    style={{ backgroundColor: mode.bg }}
                    aria-hidden="true"
                  >
                    {mode.icon}
                  </span>
                  <span className="font-display mt-1 text-[14px] font-extrabold text-[var(--ink)]">
                    {mode.title}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--mu)]">{mode.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Word List */}
          <div>
            <h3 className="font-display mb-2.5 text-[16px] font-extrabold text-[var(--ink)]">
              Senarai Kosa Kata ({deck.words.length})
            </h3>
            <div className="space-y-2">
              {deck.words.map((w) => {
                const mastery = progress.words[w.id]?.mastery ?? 0;
                const isSpeaking = speakingWordId === w.id;
                const wordArt = getWordPixarArtwork(w, deck);
                return (
                  <div
                    key={w.id}
                    className="flex items-center gap-2.5 rounded-[18px] bg-white px-3 py-2.5 shadow-[var(--sh)]"
                  >
                    <PixarIllustration
                      src={wordArt.src}
                      svgKey={wordArt.svgKey}
                      fallbackSrc={wordArt.fallbackSrc}
                      fallbackSvgKey={wordArt.fallbackSvgKey}
                      alt={wordArt.alt}
                      fallbackEmoji={deck.icon}
                      className="h-10 w-10 shrink-0 rounded-[13px] border border-[var(--ln)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSpeakRow(w.id, w.word)}
                      aria-label={`Sebut ${w.word}`}
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all hover:scale-105 active:scale-95 ${
                        isSpeaking
                          ? 'bg-[var(--vi)] text-white ring-2 ring-[var(--vi)]/35'
                          : 'bg-[var(--ss)] text-[var(--sd)]'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[13.5px] font-extrabold text-[var(--ink)]">
                          {w.word}
                        </span>
                        {w.phonetic && (
                          <span className="text-[11px] font-semibold text-[var(--fa)]">
                            {w.phonetic}
                          </span>
                        )}
                      </div>
                      <span className="block text-[12px] font-bold text-[var(--mu)]">
                        {w.meaning}
                      </span>
                      {w.example && (
                        <span className="mt-0.5 block text-[11px] italic text-[var(--fa)]">
                          “{w.example}”
                        </span>
                      )}
                    </div>
                    <div className="flex w-16 shrink-0 flex-col items-end gap-1">
                      <span className="tabular-nums text-[10.5px] font-extrabold text-[var(--mu)]">
                        {mastery}%
                      </span>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--s3)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${mastery}%`,
                            background:
                              mastery >= 80
                                ? 'var(--gr)'
                                : 'linear-gradient(90deg, var(--vi), var(--pa))',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
