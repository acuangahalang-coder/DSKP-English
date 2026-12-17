import { Volume2 } from 'lucide-react';
import type { Deck, ProfileProgress, StudyMode } from '../types/vocab';
import {
  getHeatmapDays,
  getOverallStats,
  getWeakWords,
  getYearMasteryBreakdown,
} from '../utils/studyEngine';
import { speakEnglishWord } from '../utils/storage';

interface ProgressViewProps {
  decks: Deck[];
  progress: ProfileProgress;
  soundEnabled: boolean;
  onPracticeDeck: (deck: Deck, mode: StudyMode) => void;
  onNotify?: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

const MODE_BADGE: Record<StudyMode, { label: string; icon: string }> = {
  flashcard: { label: 'Kad Imbas', icon: '🃏' },
  quiz: { label: 'Kuiz Pantas', icon: '🎯' },
  match: { label: 'Padan Kata', icon: '🧩' },
  spell: { label: 'Eja Kata', icon: '✏️' },
  jumble: { label: 'Susun Huruf', icon: '🔤' },
  listen: { label: 'Dengar', icon: '🎧' },
  sent: { label: 'Bina Ayat', icon: '🧱' },
};

export function ProgressView({
  decks,
  progress,
  soundEnabled,
  onPracticeDeck,
  onNotify,
}: ProgressViewProps) {
  const overall = getOverallStats(decks, progress);
  const yearBars = getYearMasteryBreakdown(decks, progress);
  const weakWords = getWeakWords(decks, progress, 6);
  const heatDays = getHeatmapDays(progress.activityByDate, 84);

  const heatColor = (count: number) => {
    if (count === 0) return '#EFEBFD';
    if (count === 1) return '#D6CCFA';
    if (count === 2) return '#B3A4F5';
    if (count === 3) return '#8E7FF5';
    return '#FFB877';
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-[26px] font-extrabold text-[var(--ink)]">
          Kemajuan <em className="not-italic text-[var(--v2)]">Pembelajaran</em>
        </h1>
        <p className="text-[13.5px] font-semibold text-[var(--mu)]">
          Pantau tahap penguasaan kosa kata Tahun 1–6, konsistensi latihan harian, dan perkataan yang perlu diulang kaji.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-[26px] bg-white p-4.5 shadow-[var(--sh)]">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-[18px] bg-[var(--vs)] text-[22px]"
          >
            📚
          </span>
          <div>
            <b className="tabular-nums font-display block text-[23px] font-extrabold text-[var(--ink)]">
              {overall.masteredWords}
            </b>
            <small className="text-[11px] font-bold text-[var(--mu)]">Kata Dikuasai</small>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-[26px] bg-white p-4.5 shadow-[var(--sh)]">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-[18px] bg-[var(--gs)] text-[22px]"
          >
            ✅
          </span>
          <div>
            <b className="tabular-nums font-display block text-[23px] font-extrabold text-[var(--ink)]">
              {overall.sessionCount}
            </b>
            <small className="text-[11px] font-bold text-[var(--mu)]">Sesi Selesai</small>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-[26px] bg-white p-4.5 shadow-[var(--sh)]">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-[18px] bg-[var(--ss)] text-[22px]"
          >
            🎯
          </span>
          <div>
            <b className="tabular-nums font-display block text-[23px] font-extrabold text-[var(--ink)]">
              {overall.avgAccuracy}%
            </b>
            <small className="text-[11px] font-bold text-[var(--mu)]">Purata Ketepatan</small>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-[26px] bg-white p-4.5 shadow-[var(--sh)]">
          <span
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-[18px] bg-[var(--pas)] text-[22px]"
          >
            🔥
          </span>
          <div>
            <b className="tabular-nums font-display block text-[23px] font-extrabold text-[var(--ink)]">
              {overall.streakDays} hari
            </b>
            <small className="text-[11px] font-bold text-[var(--mu)]">Hari Berturut</small>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Year Mastery Breakdown */}
        <section className="rounded-[26px] bg-white p-5 shadow-[var(--sh)]">
          <h2 className="font-display mb-4 text-[18px] font-extrabold text-[var(--ink)]">
            Penguasaan Mengikut Tahun
          </h2>
          <div className="space-y-3">
            {yearBars.map((row) => (
              <div key={row.year} className="flex items-center gap-3">
                <span className="w-[74px] text-xs font-extrabold text-[var(--ink)]">
                  Tahun {row.year}
                </span>
                <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[var(--s3)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${row.percent}%`,
                      background:
                        row.percent >= 80
                          ? 'var(--gr)'
                          : 'linear-gradient(90deg, var(--vi), var(--pa))',
                    }}
                  />
                </div>
                <span className="tabular-nums w-11 text-right text-xs font-extrabold text-[var(--ink)]">
                  {row.percent}%
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 12-week Activity Heatmap */}
        <section className="rounded-[26px] bg-white p-5 shadow-[var(--sh)]">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-[18px] font-extrabold text-[var(--ink)]">
              Aktiviti 12 Minggu Terakhir
            </h2>
            <span className="text-[11px] font-bold text-[var(--mu)]">Kurang → Kerap</span>
          </div>
          <div className="overflow-x-auto pb-1">
            <div
              className="grid w-max gap-1"
              style={{
                gridAutoFlow: 'column',
                gridTemplateRows: 'repeat(7, 14px)',
              }}
            >
              {heatDays.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} sesi`}
                  aria-label={`${day.date}: ${day.count} sesi`}
                  className="h-[14px] w-[14px] rounded-[5px]"
                  style={{ background: heatColor(day.count) }}
                />
              ))}
            </div>
          </div>
          <p className="mt-3 text-[12px] font-semibold text-[var(--mu)]">
            Setiap petak mewakili satu hari latihan. Konsistensi harian membantu mengekalkan ingatan jangka panjang.
          </p>
        </section>
      </div>

      {/* Bottom Row: Weak Words & Recent Sessions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-[26px] bg-white p-5 shadow-[var(--sh)]">
          <h2 className="font-display mb-3 text-[18px] font-extrabold text-[var(--ink)]">
            Kata Perlu Ulang Kaji
          </h2>
          {weakWords.length === 0 ? (
            <p className="rounded-2xl bg-[var(--s2)] p-4 text-xs font-bold text-[var(--mu)]">
              Tiada perkataan lemah buat masa ini. Teruskan latihan kuiz atau ejaan untuk menjejak kata yang perlu diulang kaji.
            </p>
          ) : (
            <div className="space-y-2">
              {weakWords.map((item) => {
                const targetDeck = decks.find((d) => d.id === item.deckId);
                return (
                  <div
                    key={item.word.id}
                    className="flex items-center gap-2.5 rounded-[18px] bg-[var(--s2)] px-3 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!soundEnabled) {
                          onNotify?.('Audio sebutan sedang dibisukan. Tekan ikon bunyi di atas untuk aktifkan.', 'info');
                          return;
                        }
                        speakEnglishWord(item.word.word, soundEnabled);
                      }}
                      aria-label={`Sebut ${item.word.word}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--ss)] text-[var(--sd)] transition-transform hover:scale-105 active:scale-95"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-[13px] font-extrabold text-[var(--ink)]">
                        {item.word.word} — {item.word.meaning}
                      </b>
                      <small className="block truncate text-[11px] font-bold text-[var(--mu)]">
                        {item.deckTitle} · Penguasaan {item.mastery}%
                      </small>
                    </div>
                    {targetDeck && (
                      <button
                        type="button"
                        onClick={() => onPracticeDeck(targetDeck, 'quiz')}
                        className="h-8 shrink-0 rounded-full px-3.5 font-display text-xs font-bold text-[var(--pad)]"
                        style={{ background: 'var(--gp)' }}
                      >
                        Latih
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-[26px] bg-white p-5 shadow-[var(--sh)]">
          <h2 className="font-display mb-3 text-[18px] font-extrabold text-[var(--ink)]">
            Sesi Latihan Terkini
          </h2>
          {progress.sessions.length === 0 ? (
            <p className="rounded-2xl bg-[var(--s2)] p-4 text-xs font-bold text-[var(--mu)]">
              Belum ada sesi selesai. Pilih mana-mana dek di halaman Teroka untuk memulakan sesi pertama anda.
            </p>
          ) : (
            <div className="space-y-2">
              {progress.sessions.slice(0, 6).map((s) => {
                const badge = MODE_BADGE[s.mode];
                return (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 rounded-[18px] bg-[var(--s2)] px-3 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-base shadow-xs"
                    >
                      {badge.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-[13px] font-extrabold text-[var(--ink)]">
                        {s.deckTitle}
                      </b>
                      <small className="block text-[11px] font-bold text-[var(--mu)]">
                        {badge.label} · {s.correct}/{s.total} tepat · +{s.xpEarned} XP
                      </small>
                    </div>
                    <span className="tabular-nums font-display text-sm font-extrabold text-[var(--v2)]">
                      {s.accuracy}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
