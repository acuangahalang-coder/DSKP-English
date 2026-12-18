import { useState } from 'react';
import { Copy, Plus, UserPlus, Users } from 'lucide-react';
import { DECK_HUES } from '../data/dskpDecks';
import type { Classroom, Deck, Profile, YearLevel } from '../types/vocab';
import { getDeckPixarArtwork } from '../utils/pixarArt';
import { PixarIllustration } from './MascotArt';

interface ClassroomViewProps {
  classrooms: Classroom[];
  allDecks: Deck[];
  activeProfile: Profile;
  activeMasteredWords: number;
  activeXp: number;
  onCreateClassroom: (classroom: Classroom) => void;
  onJoinClassroom: (code: string) => string | null;
  onOpenDeck: (deck: Deck) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ClassroomView({
  classrooms,
  allDecks,
  activeProfile,
  activeMasteredWords,
  activeXp,
  onCreateClassroom,
  onJoinClassroom,
  onOpenDeck,
  onNotify,
}: ClassroomViewProps) {
  const [selectedClassId, setSelectedClassId] = useState<string>(classrooms[0]?.id ?? '');
  const [joinCode, setJoinCode] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [newClassYear, setNewClassYear] = useState<YearLevel>(activeProfile.year);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const activeClass =
    classrooms.find((c) => c.id === selectedClassId) ?? classrooms[0] ?? null;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      onNotify(`Kod kelas ${code} disalin.`, 'success');
    } catch {
      onNotify(`Kod kelas: ${code}`, 'info');
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = joinCode.trim().toUpperCase();
    if (!trimmed) return;
    const joinedClassId = onJoinClassroom(trimmed);
    if (joinedClassId) {
      setSelectedClassId(joinedClassId);
      setJoinCode('');
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newClassName.trim().length < 2) {
      onNotify('Masukkan nama kelas sekurang-kurangnya 2 aksara.', 'error');
      return;
    }
    const generatedCode = `DSKP${newClassYear}${Math.random()
      .toString(36)
      .slice(2, 4)
      .toUpperCase()}`;
    const defaultAssigned = allDecks
      .filter((d) => d.year === newClassYear)
      .slice(0, 2)
      .map((d) => d.id);

    const created: Classroom = {
      id: `cls-${Date.now()}`,
      name: newClassName.trim(),
      year: newClassYear,
      code: generatedCode,
      teacherName: activeProfile.name,
      gradient: DECK_HUES[newClassYear % DECK_HUES.length].gradient,
      assignedDeckIds: defaultAssigned,
      members: [
        {
          id: activeProfile.id,
          name: activeProfile.name,
          avatar: activeProfile.avatar,
          role: activeProfile.role,
          masteredWords: activeMasteredWords,
          xp: activeXp,
        },
      ],
    };

    onCreateClassroom(created);
    setSelectedClassId(created.id);
    setNewClassName('');
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-extrabold text-[var(--ink)]">
            Kelas &amp; <em className="not-italic text-[var(--v2)]">Tugasan Murid</em>
          </h1>
          <p className="text-[13.5px] font-semibold text-[var(--mu)]">
            Sertai kelas menggunakan kod jemputan atau cipta bilik darjah maya untuk berkongsi dek DSKP.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13.5px] font-bold text-[var(--pad)] shadow-sm"
          style={{ background: 'var(--gp)' }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showCreateForm ? 'Tutup Borang' : 'Cipta Kelas'}</span>
        </button>
      </div>

      {/* Join & Create Controls */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <form
          onSubmit={handleJoinSubmit}
          className="flex items-center gap-2 rounded-[24px] bg-white p-3.5 shadow-[var(--sh)]"
        >
          <UserPlus className="ml-1 h-5 w-5 shrink-0 text-[var(--vi)]" aria-hidden="true" />
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Masukkan kod kelas (cth: DSKP4B)"
            aria-label="Kod jemputan kelas"
            className="h-10 flex-1 rounded-full bg-[var(--s2)] px-4 text-xs font-extrabold uppercase text-[var(--ink)] focus:ring-2 focus:ring-[var(--vi)] focus:outline-none"
          />
          <button
            type="submit"
            className="h-10 rounded-full bg-[var(--nav)] px-4 text-xs font-extrabold text-white"
          >
            Sertai
          </button>
        </form>

        {showCreateForm && (
          <form
            onSubmit={handleCreateSubmit}
            className="flex flex-wrap items-center gap-2 rounded-[24px] bg-white p-3.5 shadow-[var(--sh)]"
          >
            <input
              type="text"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Nama kelas (cth: 5 Cemerlang)"
              aria-label="Nama kelas baharu"
              className="h-10 min-w-[150px] flex-1 rounded-full bg-[var(--s2)] px-4 text-xs font-bold text-[var(--ink)] focus:ring-2 focus:ring-[var(--vi)] focus:outline-none"
            />
            <select
              value={newClassYear}
              onChange={(e) => setNewClassYear(Number(e.target.value) as YearLevel)}
              aria-label="Tahun kelas"
              className="h-10 rounded-full bg-[var(--s2)] px-3 text-xs font-bold text-[var(--ink)]"
            >
              {[1, 2, 3, 4, 5, 6].map((y) => (
                <option key={y} value={y}>
                  Tahun {y}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="h-10 rounded-full px-4 font-display text-xs font-bold text-[var(--pad)]"
              style={{ background: 'var(--gp)' }}
            >
              Bina
            </button>
          </form>
        )}
      </div>

      {/* Classroom Selector Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {classrooms.map((cls) => {
          const isSelected = activeClass?.id === cls.id;
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() => setSelectedClassId(cls.id)}
              className={`flex min-h-[142px] flex-col gap-2 rounded-[26px] p-5 text-left text-white shadow-[var(--sh2)] transition-transform hover:-translate-y-0.5 ${
                isSelected ? 'ring-3 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--bg)]' : ''
              }`}
              style={{ background: cls.gradient }}
            >
              <h2 className="font-display text-[18px] font-extrabold leading-snug">
                {cls.name}
              </h2>
              <p className="text-xs font-bold text-white/90">
                Guru: {cls.teacherName} · Tahun {cls.year}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 text-[11px] font-extrabold">
                <span className="rounded-full bg-white/24 px-3 py-1">
                  Kod: {cls.code}
                </span>
                <span className="rounded-full bg-white/24 px-3 py-1">
                  {cls.members.length} ahli
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Classroom Detail */}
      {activeClass && (
        <div className="space-y-4">
          <section
            className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] p-6 text-white shadow-[var(--sh2)]"
            style={{ background: activeClass.gradient }}
          >
            <div>
              <h2 className="font-display text-[22px] font-extrabold">{activeClass.name}</h2>
              <p className="mt-0.5 text-xs font-bold text-white/90">
                Tahun {activeClass.year} · Dikendalikan oleh {activeClass.teacherName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyCode(activeClass.code)}
              aria-label={`Salin kod kelas ${activeClass.code}`}
              className="inline-flex items-center gap-2.5 rounded-full border-2 border-dashed border-white/60 bg-white/20 px-5 py-2 font-display text-lg font-extrabold tracking-widest hover:bg-white/30"
            >
              <span>{activeClass.code}</span>
              <Copy className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Assigned Decks */}
            <section className="rounded-[26px] bg-white p-5 shadow-[var(--sh)]">
              <h3 className="font-display mb-3 text-[17px] font-extrabold text-[var(--ink)]">
                Tugasan Dek Kelas
              </h3>
              <div className="space-y-2.5">
                {activeClass.assignedDeckIds
                  .map((id) => allDecks.find((d) => d.id === id))
                  .filter((d): d is Deck => Boolean(d))
                  .map((deck) => {
                    const art = getDeckPixarArtwork(deck.id, deck.year, deck.title);
                    return (
                      <button
                        key={deck.id}
                        type="button"
                        onClick={() => onOpenDeck(deck)}
                        className="flex w-full items-center gap-3 rounded-[20px] bg-[var(--s2)] p-3 text-left transition-transform hover:-translate-y-0.5"
                      >
                        <PixarIllustration
                          src={art.src}
                          svgKey={art.svgKey}
                          fallbackSrc={art.fallbackSrc}
                          fallbackSvgKey={art.fallbackSvgKey}
                          alt={art.alt}
                          fallbackEmoji={deck.icon}
                          className="h-11 w-14 shrink-0 rounded-[14px] border border-white shadow-xs"
                        />
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-[13.5px] font-extrabold text-[var(--ink)]">
                            {deck.title}
                          </b>
                          <small className="block text-[11px] font-bold text-[var(--mu)]">
                            Tahun {deck.year} · {deck.words.length} kata
                          </small>
                        </div>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[var(--v2)] shadow-xs">
                          Latih →
                        </span>
                      </button>
                    );
                  })}
              </div>
            </section>

            {/* Class Roster */}
            <section className="rounded-[26px] bg-white p-5 shadow-[var(--sh)]">
              <h3 className="font-display mb-3 flex items-center gap-2 text-[17px] font-extrabold text-[var(--ink)]">
                <Users className="h-4 w-4 text-[var(--vi)]" aria-hidden="true" />
                <span>Ahli Kelas ({activeClass.members.length})</span>
              </h3>
              <div className="space-y-2">
                {activeClass.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 rounded-[18px] bg-[var(--s2)] px-3 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg"
                      style={{ background: 'linear-gradient(140deg, #C9BEFB, #FFD3AC)' }}
                    >
                      {m.avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-[13px] font-extrabold text-[var(--ink)]">
                        {m.name}
                      </b>
                      <small className="block text-[11px] font-bold text-[var(--mu)]">
                        {m.role} · {m.masteredWords} kata dikuasai
                      </small>
                    </div>
                    <span className="tabular-nums font-display text-xs font-extrabold text-[var(--v2)]">
                      {m.xp} XP
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
