import { Flame, Plus, Search, Sparkles, Volume2 } from 'lucide-react';
import type {
  Deck,
  DeckSortOption,
  DeckStatusFilter,
  Profile,
  ProfileProgress,
  YearLevel,
} from '../types/vocab';
import {
  STREAK_MILESTONES,
  filterAndSortDecks,
  getDeckStats,
  getOverallStats,
  getStreakMilestoneStatus,
} from '../utils/studyEngine';
import { speakEnglishWord } from '../utils/storage';
import { ProgressRing } from './ProgressRing';

interface ExploreViewProps {
  decks: Deck[];
  progress: ProfileProgress;
  activeProfile: Profile;
  selectedYear: YearLevel | 'all' | 'custom';
  onSelectYear: (y: YearLevel | 'all' | 'custom') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: DeckStatusFilter;
  onStatusChange: (s: DeckStatusFilter) => void;
  sortBy: DeckSortOption;
  onSortChange: (s: DeckSortOption) => void;
  onOpenDeck: (deck: Deck) => void;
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

export function ExploreView({
  decks,
  progress,
  activeProfile,
  selectedYear,
  onSelectYear,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
  onOpenDeck,
  onCreateDeckClick,
  onNotify,
}: ExploreViewProps) {
  const overall = getOverallStats(decks, progress);
  const streakInfo = getStreakMilestoneStatus(overall.streakDays);
  const filteredDecks = filterAndSortDecks(decks, progress, {
    year: selectedYear,
    query: searchQuery,
    status: statusFilter,
    sort: sortBy,
  });

  const resetFilters = () => {
    onSelectYear('all');
    onSearchChange('');
    onStatusChange('all');
  };

  const handleSpeakSample = (word: string) => {
    const ok = speakEnglishWord(word);
    if (!ok) {
      onNotify('Pelayar ini tidak menyokong audio Web Speech.', 'info');
    }
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section
        aria-label="Ringkasan pembelajaran"
        className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] p-6 md:p-7 text-white shadow-[0_24px_50px_-18px_rgb(43_34_96_/_0.38)]"
        style={{
          background:
            'radial-gradient(600px 300px at 105% -30%, rgb(255 176 32 / 0.48), transparent 55%), linear-gradient(128deg, #5B3DF0, #8A3FE8 50%, #E83A8C)',
        }}
      >
        <div className="max-w-xl">
          <h1 className="font-display text-[24px] md:text-[32px] font-extrabold leading-tight [text-wrap:balance]">
            Selamat belajar, {activeProfile.name}!
          </h1>
          <p className="mt-1.5 text-[13.5px] font-semibold text-white/90">
            Kuasai kosa kata Bahasa Inggeris selaras DSKP &amp; CEFR Tahun 1–6 melalui kad imbas, kuiz, padanan, ejaan, dan audio sebutan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="min-w-[96px] rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
            <span className="tabular-nums font-display block text-[22px] font-extrabold leading-tight">
              {overall.masteredWords}/{overall.totalWords}
            </span>
            <span className="block text-[11px] font-bold text-white/90">Dikuasai</span>
          </div>
          <div className="min-w-[90px] rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
            <span className="tabular-nums font-display block text-[22px] font-extrabold leading-tight">
              {overall.streakDays} hari
            </span>
            <span className="block text-[11px] font-bold text-white/90">Berturut</span>
          </div>
          <div className="min-w-[88px] rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-center backdrop-blur-xs">
            <span className="tabular-nums font-display block text-[22px] font-extrabold leading-tight">
              {overall.xp} XP
            </span>
            <span className="block text-[11px] font-bold text-white/90">Mata XP</span>
          </div>
        </div>
      </section>

      {/* Daily Streak Milestones Strip */}
      <section
        aria-label="Pencapaian streak harian"
        className="flex flex-col gap-3.5 rounded-[22px] border-[1.5px] border-[var(--ln)] bg-white p-4.5 shadow-[var(--sh)] xl:flex-row xl:items-center xl:justify-between"
      >
        <div className="flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--as)] text-[var(--ad)]"
          >
            <Flame className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-display text-[16px] font-extrabold text-[var(--ink)]">
                Streak Harian: <span className="tabular-nums">{streakInfo.currentDays} hari</span>
              </h2>
              <span className="text-xs font-bold text-[var(--mu)]">
                {streakInfo.nextMilestone
                  ? `${streakInfo.remainingDays} hari lagi ke "${streakInfo.nextMilestone.title}" (${streakInfo.nextMilestone.days} hari)`
                  : 'Semua pencapaian streak berjaya dibuka!'}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full max-w-[340px] overflow-hidden rounded-full bg-[#EFE8F8]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${streakInfo.progressPercent}%`,
                  background: 'linear-gradient(90deg, #FF8A3D, #FFB020)',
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
                className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11.5px] font-extrabold whitespace-nowrap ${
                  unlocked
                    ? 'border-[var(--am)]/50 bg-[var(--as)] text-[var(--ad)]'
                    : 'border-[var(--ln)] bg-[var(--bg)]/70 text-[var(--fa)]'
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

      {/* Year Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Tapis ikut tahun">
        {YEAR_CHIPS.map((chip) => {
          const isActive = selectedYear === chip.id;
          return (
            <button
              key={String(chip.id)}
              type="button"
              onClick={() => onSelectYear(chip.id)}
              aria-pressed={isActive}
              className={`h-[42px] shrink-0 rounded-[14px] px-4 text-[13.5px] font-extrabold whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)] ${
                isActive
                  ? 'text-white shadow-[var(--sh)]'
                  : 'border-2 border-[var(--ln)] bg-white text-[var(--mu)] hover:border-[#D9C6F5] hover:text-[var(--ink)]'
              }`}
              style={isActive ? { background: 'var(--g)' } : undefined}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[210px] flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mu)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari topik, perkataan Inggeris atau maksud BM..."
            aria-label="Cari dek kosa kata"
            className="h-[42px] w-full rounded-[14px] border-[1.5px] border-[var(--l2)] bg-white pl-10 pr-3.5 text-[13.5px] font-semibold text-[var(--ink)] placeholder:text-[var(--fa)] focus:border-[var(--vi)] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as DeckStatusFilter)}
          aria-label="Tapis status kemajuan"
          className="h-[42px] rounded-[14px] border-[1.5px] border-[var(--l2)] bg-white px-3 text-[13px] font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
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
          className="h-[42px] rounded-[14px] border-[1.5px] border-[var(--l2)] bg-white px-3 text-[13px] font-bold text-[var(--ink)] focus:border-[var(--vi)] focus:outline-none"
        >
          <option value="year_asc">Susun: Tahun 1–6</option>
          <option value="progress_desc">Susun: Kemajuan Tertinggi</option>
          <option value="title_asc">Susun: Abjad A–Z</option>
          <option value="words_desc">Susun: Bilangan Kata</option>
        </select>

        <button
          type="button"
          onClick={onCreateDeckClick}
          className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-[14px] px-4 text-[13px] font-extrabold text-white shadow-[var(--sh)] transition-transform active:scale-95 whitespace-nowrap"
          style={{ background: 'var(--g)' }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Cipta Dek</span>
        </button>
      </div>

      {/* Deck Grid */}
      {filteredDecks.length === 0 ? (
        <div className="rounded-[22px] border-[1.5px] border-[var(--ln)] bg-white p-10 text-center shadow-[var(--sh)]">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--vs)] text-2xl">
            <Sparkles className="h-6 w-6 text-[var(--vi)]" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-extrabold text-[var(--ink)]">
            Tiada dek sepadan ditemui
          </h2>
          <p className="mx-auto mt-1 max-w-md text-[13.5px] font-semibold text-[var(--mu)]">
            Cuba ubah kata kunci carian, pilih tahun lain, atau cipta dek kosa kata anda sendiri.
          </p>
          <div className="mt-4 flex justify-center gap-2.5">
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 rounded-xl border-[1.5px] border-[var(--l2)] bg-white px-4 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--vs)]"
            >
              Set Semula Penapis
            </button>
            <button
              type="button"
              onClick={onCreateDeckClick}
              className="h-10 rounded-xl px-4 text-xs font-extrabold text-white shadow-sm"
              style={{ background: 'var(--g)' }}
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
            const statusText =
              stats.status === 'mastered'
                ? 'Selesai'
                : stats.status === 'in_progress'
                ? `${stats.mastered}/${stats.total} dikuasai`
                : 'Belum mula';

            return (
              <article
                key={deck.id}
                className="group flex min-h-[192px] flex-col gap-3 rounded-[22px] border-[1.5px] border-[var(--ln)] bg-white p-4.5 shadow-[var(--sh)] transition-all hover:-translate-y-1 hover:border-[#D9C6F5]"
              >
                <button
                  type="button"
                  onClick={() => onOpenDeck(deck)}
                  className="flex flex-1 flex-col gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
                >
                  <div className="flex w-full items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-[15px] text-2xl text-white shadow-sm"
                      style={{ background: deck.gradient }}
                    >
                      {deck.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-[17px] font-extrabold leading-snug text-[var(--ink)] group-hover:text-[var(--v2)]">
                        {deck.title}
                      </h3>
                      <p className="mt-0.5 text-[12px] font-bold text-[var(--mu)]">
                        Tahun {deck.year} · {deck.cefrLevel} · {stats.total} kata
                      </p>
                    </div>
                    <ProgressRing percent={stats.percent} accentColor={deck.accent} />
                  </div>

                  <p className="line-clamp-2 text-[12.5px] font-semibold leading-relaxed text-[var(--mu)]">
                    {deck.description}
                  </p>
                </button>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--ln)] pt-2.5 text-[12px] font-bold">
                  {sampleWord && (
                    <button
                      type="button"
                      onClick={() => handleSpeakSample(sampleWord.word)}
                      aria-label={`Dengar contoh sebutan ${sampleWord.word}`}
                      className="inline-flex h-7 items-center gap-1 rounded-lg bg-[var(--ss)] px-2 text-[11px] font-extrabold text-[var(--sd)] hover:brightness-95"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="max-w-[100px] truncate">{sampleWord.word}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenDeck(deck)}
                    className="ml-auto inline-flex items-center gap-1 text-[var(--v2)] hover:underline"
                  >
                    <span
                      className={
                        stats.status === 'mastered'
                          ? 'text-[var(--gd)]'
                          : stats.status === 'in_progress'
                          ? 'text-[var(--v2)]'
                          : 'text-[var(--mu)]'
                      }
                    >
                      {statusText}
                    </span>
                    <span>· Buka →</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
