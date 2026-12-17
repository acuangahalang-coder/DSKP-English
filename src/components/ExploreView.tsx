import { useEffect, useState } from 'react';
import { ArrowUpRight, Flame, Plus, Search, Sparkles, Volume2, X } from 'lucide-react';
import type {
  CurriculumSource,
  Deck,
  DeckSortOption,
  DeckStatusFilter,
  Profile,
  ProfileProgress,
  StudyMode,
  YearLevel,
} from '../types/vocab';
import {
  STREAK_MILESTONES,
  filterAndSortDecks,
  getDeckStats,
  getOverallStats,
  getStreakMilestoneStatus,
} from '../utils/studyEngine';
import { PIXAR_MASCOTS, getDeckPixarArtwork } from '../utils/pixarArt';
import { speakEnglishWord } from '../utils/storage';
import { PixarIllustration } from './MascotArt';

interface ExploreViewProps {
  decks: Deck[];
  progress: ProfileProgress;
  activeProfile: Profile;
  soundEnabled: boolean;
  selectedYear: YearLevel | 'all' | 'custom';
  onSelectYear: (y: YearLevel | 'all' | 'custom') => void;
  selectedCurriculum: 'all' | CurriculumSource;
  onSelectCurriculum: (c: 'all' | CurriculumSource) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: DeckStatusFilter;
  onStatusChange: (s: DeckStatusFilter) => void;
  sortBy: DeckSortOption;
  onSortChange: (s: DeckSortOption) => void;
  onOpenDeck: (deck: Deck) => void;
  onStartMode: (deck: Deck, mode: StudyMode) => void;
  onCreateDeckClick: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

const YEAR_CHIPS: Array<{ id: YearLevel | 'all' | 'custom'; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 1, label: 'Tahun 1' },
  { id: 2, label: 'Tahun 2' },
  { id: 3, label: 'Tahun 3' },
  { id: 4, label: 'Tahun 4' },
  { id: 5, label: 'Tahun 5' },
  { id: 6, label: 'Tahun 6' },
  { id: 'custom', label: 'Dek Saya' },
];

const QUICK_MODES: Array<{
  id: StudyMode;
  icon: string;
  label: string;
  bg: string;
}> = [
  { id: 'flashcard', icon: '🃏', label: 'Kad Imbas', bg: '#EFEBFD' },
  { id: 'quiz', icon: '🎯', label: 'Kuiz', bg: '#FFE9F0' },
  { id: 'match', icon: '🧩', label: 'Padanan', bg: '#E1F7EF' },
  { id: 'spell', icon: '✏️', label: 'Ejaan', bg: '#FFF0E1' },
  { id: 'listen', icon: '🎧', label: 'Dengar', bg: '#E6F3FE' },
  { id: 'jumble', icon: '🔤', label: 'Susun Huruf', bg: '#FFF5DF' },
  { id: 'sent', icon: '🧱', label: 'Bina Ayat', bg: '#E1F7EF' },
];

export function ExploreView({
  decks,
  progress,
  activeProfile,
  soundEnabled,
  selectedYear,
  onSelectYear,
  selectedCurriculum,
  onSelectCurriculum,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  onOpenDeck,
  onStartMode,
  onCreateDeckClick,
  onNotify,
}: ExploreViewProps) {
  const [quickPickerMode, setQuickPickerMode] = useState<StudyMode | null>(null);
  const [speakingDeckId, setSpeakingDeckId] = useState<string | null>(null);

  useEffect(() => {
    if (!quickPickerMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickPickerMode(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickPickerMode]);

  const overall = getOverallStats(decks, progress);
  const streakInfo = getStreakMilestoneStatus(overall.streakDays);
  const filteredDecks = filterAndSortDecks(decks, progress, {
    year: selectedYear,
    curriculum: selectedCurriculum,
    query: searchQuery,
    status: statusFilter,
    sort: sortBy,
  });

  const dskpCount = decks.filter((d) => (d.curriculum ?? 'DSKP') === 'DSKP').length;
  const smCount = decks.filter((d) => d.curriculum === 'Super Minds').length;

  // Level calculation (6 mastered words per level)
  const level = 1 + Math.floor(overall.masteredWords / 6);
  const intoLevel = overall.masteredWords % 6;
  const levelPct = Math.round((intoLevel / 6) * 100);
  const overallPct =
    overall.totalWords > 0
      ? Math.round((overall.masteredWords / overall.totalWords) * 100)
      : 0;

  // Recommended deck for the two featured cards (preferring user's year or first unmastered)
  const recommendedDeck =
    decks.find((d) => d.year === activeProfile.year && getDeckStats(d, progress).status !== 'mastered') ??
    decks.find((d) => getDeckStats(d, progress).status !== 'mastered') ??
    decks[0];

  const resetFilters = () => {
    onSelectYear('all');
    onSelectCurriculum('all');
    onSearchChange('');
    onStatusChange('all');
  };

  const handleSpeakSample = (deckId: string, word: string) => {
    if (!soundEnabled) {
      onNotify('Audio sebutan sedang dibisukan. Tekan ikon bunyi di atas untuk aktifkan.', 'info');
      return;
    }
    const ok = speakEnglishWord(word, soundEnabled, {
      onStart: () => setSpeakingDeckId(deckId),
      onEnd: () => setSpeakingDeckId((prev) => (prev === deckId ? null : prev)),
    });
    if (!ok) {
      setSpeakingDeckId(null);
      onNotify('Pelayar ini tidak menyokong audio Web Speech.', 'info');
    }
  };

  const selectedQuickModeMeta = QUICK_MODES.find((m) => m.id === quickPickerMode);

  return (
    <div className="space-y-5">
      {/* Greeting Header Row */}
      <section aria-label="Salam pengguna" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative h-[56px] w-[56px] shrink-0">
            <PixarIllustration
              src={PIXAR_MASCOTS.readingKid.src}
              alt={PIXAR_MASCOTS.readingKid.alt}
              fallbackEmoji={activeProfile.avatar}
              eager
              className="h-full w-full rounded-full border-2 border-white shadow-[var(--sh)]"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-[var(--s2)] text-xs shadow-xs"
            >
              {activeProfile.avatar}
            </span>
          </div>
          <div>
            <h1 className="font-display text-[22px] sm:text-[26px] font-extrabold leading-tight text-[var(--ink)]">
              Hello, {activeProfile.name}!
            </h1>
            <p className="text-[12px] font-bold text-[var(--mu)]">
              Kemajuan <span className="tabular-nums text-[var(--ink)]">{overallPct}%</span> ·{' '}
              <span className="tabular-nums">{overall.masteredWords}/{overall.totalWords}</span> kata ·{' '}
              <span className="tabular-nums text-[var(--v2)]">{overall.xp} XP</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateDeckClick}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 font-display text-[13.5px] font-bold text-[var(--pad)] shadow-[0_10px_22px_-10px_rgb(240_149_79_/_0.9)] transition-transform hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
          style={{ background: 'var(--gp)' }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Cipta Dek</span>
        </button>
      </section>

      {/* Level Progress Banner (purple card with peach slider + 3D Pixar Trophy) */}
      <section
        aria-label="Tahap penguasaan semasa"
        className="relative flex items-center gap-4 overflow-hidden rounded-[26px] px-5 py-4.5 text-white shadow-[var(--sh2)]"
        style={{ background: 'linear-gradient(135deg, #9C8DF7 0%, #7C6FF0 55%, #6353DA 100%)' }}
      >
        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-[18px] sm:text-[20px] font-extrabold leading-tight">
              Tahap {level} · Penjelajah DSKP
            </h2>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-extrabold">
              {overall.xp} XP
            </span>
          </div>
          <p className="mt-0.5 text-[12px] font-semibold text-white/95">
            {6 - intoLevel} perkataan lagi untuk mencapai Tahap {level + 1}!
          </p>

          {/* Peach Track with Glowing White Knob */}
          <div className="relative mt-3.5 h-3 w-full rounded-full bg-white/28">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(levelPct, 4)}%`,
                background: 'linear-gradient(90deg, #FFD3AC, var(--pa))',
              }}
            />
            <span
              aria-hidden="true"
              className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0_/_0.25)] transition-all duration-500"
              style={{ left: `${Math.max(levelPct, 4)}%` }}
            />
          </div>
        </div>

        <div className="shrink-0">
          <PixarIllustration
            src={PIXAR_MASCOTS.trophy.src}
            fallbackSrc={PIXAR_MASCOTS.trophy.fallbackSrc}
            fallbackSvgKey={PIXAR_MASCOTS.trophy.fallbackSvgKey}
            alt={PIXAR_MASCOTS.trophy.alt}
            fallbackEmoji="🏆"
            eager
            className="h-[88px] w-[88px] sm:h-[98px] sm:w-[98px] rounded-[22px] border-2 border-white/35 shadow-[0_12px_24px_-8px_rgb(42_42_69_/_0.45)]"
          />
        </div>
      </section>

      {/* Daily Streak Milestones Strip */}
      <section
        aria-label="Pencapaian streak harian"
        className="flex flex-col gap-3 rounded-[26px] bg-white p-4.5 shadow-[var(--sh)] xl:flex-row xl:items-center xl:justify-between"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-[16px] bg-[var(--as)] text-[var(--ad)]"
          >
            <Flame className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-[16px] font-extrabold text-[var(--ink)]">
                Streak Harian: <span className="tabular-nums">{streakInfo.currentDays} hari</span>
              </h2>
              <span className="text-[11.5px] font-bold text-[var(--mu)]">
                {streakInfo.nextMilestone
                  ? `${streakInfo.remainingDays} hari lagi ke "${streakInfo.nextMilestone.title}" (${streakInfo.nextMilestone.days} hari)`
                  : 'Semua pencapaian streak berjaya dibuka!'}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full max-w-[340px] overflow-hidden rounded-full bg-[var(--s3)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${
                    streakInfo.currentDays > 0
                      ? Math.max(8, streakInfo.progressPercent)
                      : 0
                  }%`,
                  background: 'linear-gradient(90deg, var(--pa), var(--pa2))',
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 xl:shrink-0">
          {STREAK_MILESTONES.map((milestone) => {
            const unlocked = streakInfo.currentDays >= milestone.days;
            return (
              <div
                key={milestone.days}
                title={`${milestone.title} (${milestone.days} hari berturut)`}
                className={`flex items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-extrabold whitespace-nowrap ${
                  unlocked
                    ? 'bg-[var(--as)] text-[var(--ad)] ring-1 ring-[var(--am)]/50'
                    : 'bg-[var(--s2)] text-[var(--fa)]'
                }`}
              >
                <span aria-hidden="true">{milestone.icon}</span>
                <span className="tabular-nums">{milestone.days}h</span>
                <span className="hidden md:inline">· {milestone.title.split(' ')[0]}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7 Pastel Squircle Category Mode Tiles */}
      <section aria-label="Mod latihan pantas">
        <div className="flex gap-3 overflow-x-auto pb-1.5 pt-0.5 sm:grid sm:grid-cols-7">
          {QUICK_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setQuickPickerMode(m.id)}
              className="group flex w-[76px] sm:w-auto shrink-0 flex-col items-center gap-1.5 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
            >
              <span
                aria-hidden="true"
                className="grid h-[60px] w-[60px] place-items-center rounded-[22px] text-[26px] shadow-[var(--sh)] transition-transform group-hover:-translate-y-1 group-hover:-rotate-3"
                style={{ backgroundColor: m.bg }}
              >
                {m.icon}
              </span>
              <span className="text-[11px] font-extrabold leading-tight text-[var(--mu)] group-hover:text-[var(--ink)]">
                {m.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Two Featured Adventure Cards with 3D Disney Pixar Animation Art */}
      {recommendedDeck && (
        <section aria-label="Aktiviti pilihan" className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <div
            className="flex items-center justify-between gap-3.5 rounded-[26px] p-4.5 sm:p-5 shadow-[var(--sh)]"
            style={{ background: 'linear-gradient(135deg, #FFF5EC, #FFE8F1)' }}
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-base shadow-xs">
                  📖
                </span>
                <h2 className="font-display text-[19px] font-extrabold text-[var(--ink)]">
                  Pelajaran Harian
                </h2>
              </div>
              <p className="text-[12.5px] font-semibold leading-relaxed text-[var(--mu)]">
                Teruskan latihan dengan dek <strong className="text-[var(--ink)]">{recommendedDeck.title}</strong> (Tahun {recommendedDeck.year}).
              </p>
              <button
                type="button"
                onClick={() => onStartMode(recommendedDeck, 'flashcard')}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--nav)] px-4 font-display text-[13px] font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95"
              >
                <span>Mula Kad Imbas</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="shrink-0">
              <PixarIllustration
                src={PIXAR_MASCOTS.lessons.src}
                alt={PIXAR_MASCOTS.lessons.alt}
                fallbackEmoji="🍎"
                eager
                className="h-[104px] w-[132px] sm:h-[114px] sm:w-[148px] rounded-[20px] border-2 border-white shadow-[var(--sh)]"
              />
            </div>
          </div>

          <div
            className="flex items-center justify-between gap-3.5 rounded-[26px] p-4.5 sm:p-5 shadow-[var(--sh)]"
            style={{ background: 'linear-gradient(135deg, #EFEBFD, #E6F3FE)' }}
          >
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-base shadow-xs">
                  🎮
                </span>
                <h2 className="font-display text-[19px] font-extrabold text-[var(--ink)]">
                  Permainan Kata
                </h2>
              </div>
              <p className="text-[12.5px] font-semibold leading-relaxed text-[var(--mu)]">
                Uji kepantasan minda melalui padanan perkataan Inggeris dan maksud Bahasa Melayu.
              </p>
              <button
                type="button"
                onClick={() => onStartMode(recommendedDeck, 'match')}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-bold text-[var(--pad)] shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95"
                style={{ background: 'var(--gp)' }}
              >
                <span>Main Padanan</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="shrink-0">
              <PixarIllustration
                src={PIXAR_MASCOTS.games.src}
                alt={PIXAR_MASCOTS.games.alt}
                fallbackEmoji="🎮"
                eager
                className="h-[104px] w-[132px] sm:h-[114px] sm:w-[148px] rounded-[20px] border-2 border-white shadow-[var(--sh)]"
              />
            </div>
          </div>
        </section>
      )}

      {/* Section Title + Search Pill + Year Chips */}
      <section aria-label="Senarai pelajaran kosa kata" className="space-y-3 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-[22px] sm:text-[25px] font-extrabold leading-tight text-[var(--ink)]">
            Pilih Pelajaran <em className="not-italic text-[var(--v2)]">Kosa Kata</em>
          </h2>
          <span className="rounded-full bg-white/80 px-3 py-1 text-[11.5px] font-extrabold text-[var(--mu)] shadow-xs">
            {filteredDecks.length} dek tersedia
          </span>
        </div>

        {/* Search Pill & Select Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mu)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari topik, perkataan Inggeris atau maksud BM..."
              aria-label="Cari dek kosa kata"
              className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[13.5px] font-semibold text-[var(--ink)] shadow-[var(--sh)] placeholder:text-[var(--fa)] focus:ring-2 focus:ring-[var(--vi)] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as DeckStatusFilter)}
            aria-label="Tapis status kemajuan"
            className="h-11 rounded-full bg-white px-4 text-[12.5px] font-bold text-[var(--ink)] shadow-[var(--sh)] focus:ring-2 focus:ring-[var(--vi)] focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="not_started">Belum Mula</option>
            <option value="in_progress">Sedang Belajar</option>
            <option value="mastered">Selesai</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as DeckSortOption)}
            aria-label="Susun senarai dek"
            className="h-11 rounded-full bg-white px-4 text-[12.5px] font-bold text-[var(--ink)] shadow-[var(--sh)] focus:ring-2 focus:ring-[var(--vi)] focus:outline-none"
          >
            <option value="year_asc">Susun: Tahun 1–6</option>
            <option value="progress_desc">Susun: Kemajuan Tertinggi</option>
            <option value="title_asc">Susun: Abjad A–Z</option>
            <option value="words_desc">Susun: Bilangan Kata</option>
          </select>
        </div>

        {/* Curriculum Filter Pills (Semua / DSKP / Super Minds 1-6) */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tapis ikut kurikulum">
          {[
            { id: 'all' as const, label: `📚 Semua Kurikulum (${decks.length})` },
            { id: 'DSKP' as const, label: `🏫 DSKP (${dskpCount})` },
            { id: 'Super Minds' as const, label: `🌟 Super Minds 1–6 (${smCount})` },
          ].map((c) => {
            const active = selectedCurriculum === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onSelectCurriculum(c.id);
                  if (selectedYear === 'custom') {
                    onSelectYear('all');
                  }
                }}
                aria-pressed={active}
                className={`h-9 shrink-0 rounded-full px-3.5 text-[12px] font-extrabold whitespace-nowrap shadow-[var(--sh)] transition-all ${
                  active
                    ? 'bg-[var(--vi)] text-white'
                    : 'bg-white text-[var(--mu)] hover:-translate-y-0.5 hover:text-[var(--ink)]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Year Filter Pill Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Tapis ikut tahun">
          {YEAR_CHIPS.map((chip) => {
            const isActive = selectedYear === chip.id;
            return (
              <button
                key={String(chip.id)}
                type="button"
                onClick={() => {
                  onSelectYear(chip.id);
                  if (chip.id === 'custom' && selectedCurriculum !== 'all') {
                    onSelectCurriculum('all');
                  }
                }}
                aria-pressed={isActive}
                className={`h-10 shrink-0 rounded-full px-4 text-[13px] font-extrabold whitespace-nowrap shadow-[var(--sh)] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)] ${
                  isActive
                    ? 'bg-[var(--nav)] text-white'
                    : 'bg-white text-[var(--mu)] hover:-translate-y-0.5 hover:text-[var(--ink)]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Deck Grid with 3D Disney Pixar Animation Art */}
        {filteredDecks.length === 0 ? (
          <div className="rounded-[26px] border-2 border-dashed border-[var(--l2)] bg-white/75 p-10 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-[var(--vs)] text-2xl">
              <Sparkles className="h-6 w-6 text-[var(--vi)]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-[var(--ink)]">
              Tiada dek sepadan ditemui
            </h3>
            <p className="mx-auto mt-1 max-w-md text-[13px] font-semibold text-[var(--mu)]">
              Cuba ubah kata kunci carian, pilih tahun lain, atau cipta dek kosa kata anda sendiri.
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 rounded-full bg-white px-4 text-xs font-extrabold text-[var(--ink)] shadow-[var(--sh)] hover:bg-[var(--vs)]"
              >
                Set Semula Penapis
              </button>
              <button
                type="button"
                onClick={onCreateDeckClick}
                className="h-10 rounded-full px-4 text-xs font-extrabold text-[var(--pad)] shadow-sm"
                style={{ background: 'var(--gp)' }}
              >
                Cipta Dek Baharu
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDecks.map((deck) => {
              const stats = getDeckStats(deck, progress);
              const sampleWord = deck.words[0];
              const art = getDeckPixarArtwork(deck.id, deck.year, deck.title);
              const isSpeaking = speakingDeckId === deck.id;

              return (
                <article
                  key={deck.id}
                  className="group relative flex min-h-[206px] flex-col gap-2 overflow-hidden rounded-[26px] bg-white p-4.5 shadow-[var(--sh)] transition-all hover:-translate-y-1 hover:shadow-[var(--sh2)]"
                >
                  {/* Top-Right Dark Navy Counter Circle */}
                  <span
                    aria-label={`${stats.mastered} daripada ${stats.total} perkataan dikuasai`}
                    className="tabular-nums font-display absolute right-3.5 top-3.5 z-20 grid h-10 w-10 place-items-center rounded-full bg-[var(--nav)] text-[11.5px] font-bold text-white shadow-sm"
                  >
                    {stats.mastered}/{stats.total}
                  </span>

                  {/* Bottom-Right Framed 3D Pixar Character / 3D SVG Illustration */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3.5 right-3.5 z-10 h-[82px] w-[102px] overflow-hidden rounded-[18px] border-2 border-white shadow-[0_10px_20px_-10px_rgb(42_42_69_/_0.35)] transition-transform duration-300 group-hover:scale-105"
                    style={{ backgroundColor: `${deck.accent}1A` }}
                  >
                    <PixarIllustration
                      src={art.src}
                      svgKey={art.svgKey}
                      fallbackSrc={art.fallbackSrc}
                      fallbackSvgKey={art.fallbackSvgKey}
                      alt={art.alt}
                      fallbackEmoji={deck.icon}
                      className="h-full w-full"
                    />
                  </div>

                  {/* Card Main Info Button */}
                  <button
                    type="button"
                    onClick={() => onOpenDeck(deck)}
                    className="relative z-10 flex flex-1 flex-col items-start gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 pr-12">
                      <span
                        className="inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[10.5px] font-extrabold"
                        style={{
                          backgroundColor: `${deck.accent}1F`,
                          color: 'var(--ink)',
                        }}
                      >
                        <span aria-hidden="true">{deck.icon}</span>
                        <span>
                          {deck.unitTag ? `${deck.unitTag} · ` : ''}Tahun {deck.year} · {deck.cefrLevel}
                        </span>
                      </span>
                      {stats.status === 'mastered' && (
                        <span className="inline-flex h-6 items-center rounded-full bg-[var(--gs)] px-2.5 text-[10.5px] font-extrabold text-[var(--gd)]">
                          ✓ Selesai
                        </span>
                      )}
                    </div>

                    <h3 className="font-display pr-12 text-[17.5px] font-extrabold leading-snug text-[var(--ink)] group-hover:text-[var(--v2)]">
                      {deck.title}
                    </h3>

                    <p className="pr-[112px] line-clamp-2 text-[12px] font-semibold leading-relaxed text-[var(--mu)]">
                      {deck.description}
                    </p>
                  </button>

                  {/* Bottom Sibling Action Row kept left of 3D artwork */}
                  <div className="relative z-10 mt-auto flex items-center gap-1.5 pt-2 pr-[112px]">
                    <button
                      type="button"
                      onClick={() => onOpenDeck(deck)}
                      className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-4 font-display text-[13px] font-bold text-[var(--pad)] shadow-xs transition-transform hover:-translate-y-0.5 active:scale-95"
                      style={{ background: 'var(--gp)' }}
                    >
                      <span>Mula</span>
                    </button>

                    {sampleWord && (
                      <button
                        type="button"
                        onClick={() => handleSpeakSample(deck.id, sampleWord.word)}
                        aria-label={`Dengar contoh sebutan ${sampleWord.word}`}
                        className={`inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-extrabold transition-all active:scale-95 ${
                          isSpeaking
                            ? 'bg-[var(--vi)] text-white ring-2 ring-[var(--vi)]/35'
                            : 'bg-[var(--ss)] text-[var(--sd)] hover:scale-105'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="max-w-[80px] truncate">{sampleWord.word}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Mode Deck Picker Modal */}
      {quickPickerMode && selectedQuickModeMeta && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickPickerMode(null);
          }}
          className="fixed inset-0 z-50 grid place-items-center bg-[#2A2A45]/45 p-4 backdrop-blur-xs"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Pilih dek untuk mod ${selectedQuickModeMeta.label}`}
            className="animate-pop-in max-h-[84vh] w-full max-w-[460px] overflow-y-auto rounded-[30px] bg-gradient-to-b from-white to-[#F5F2FE] p-6 shadow-[var(--sh2)]"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 place-items-center rounded-2xl text-xl"
                  style={{ backgroundColor: selectedQuickModeMeta.bg }}
                >
                  {selectedQuickModeMeta.icon}
                </span>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
                    Mod {selectedQuickModeMeta.label}
                  </h2>
                  <p className="text-[11.5px] font-bold text-[var(--mu)]">
                    Pilih dek untuk memulakan sesi terus
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickPickerMode(null)}
                aria-label="Tutup pilihan mod"
                className="grid h-9 w-9 place-items-center rounded-full bg-white text-[var(--mu)] shadow-xs hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              {decks.map((d) => {
                const st = getDeckStats(d, progress);
                const art = getDeckPixarArtwork(d.id, d.year, d.title);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      const modeToRun = quickPickerMode;
                      setQuickPickerMode(null);
                      onStartMode(d, modeToRun);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl bg-white p-2.5 text-left shadow-[var(--sh)] transition-transform hover:-translate-y-0.5"
                  >
                    <PixarIllustration
                      src={art.src}
                      svgKey={art.svgKey}
                      fallbackSrc={art.fallbackSrc}
                      fallbackSvgKey={art.fallbackSvgKey}
                      alt={art.alt}
                      fallbackEmoji={d.icon}
                      className="h-11 w-14 shrink-0 rounded-xl border border-[var(--ln)]"
                    />
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-[13.5px] font-extrabold text-[var(--ink)]">
                        {d.title}
                      </b>
                      <small className="block text-[11px] font-bold text-[var(--mu)]">
                        {d.unitTag ? `${d.unitTag} · ` : ''}Tahun {d.year} · {st.mastered}/{st.total} dikuasai
                      </small>
                    </div>
                    <span
                      className="rounded-full px-3 py-1 font-display text-xs font-bold text-[var(--pad)]"
                      style={{ background: 'var(--gp)' }}
                    >
                      Mula
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
