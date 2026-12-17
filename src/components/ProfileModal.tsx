import { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { AVATARS } from '../data/dskpDecks';
import type { Profile, YearLevel } from '../types/vocab';

interface ProfileModalProps {
  isOpen: boolean;
  profiles: Profile[];
  activeProfileId: string;
  onClose: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (profile: Profile) => void;
}

export function ProfileModal({
  isOpen,
  profiles,
  activeProfileId,
  onClose,
  onSelectProfile,
  onCreateProfile,
}: ProfileModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Murid' | 'Guru'>('Murid');
  const [year, setYear] = useState<YearLevel>(4);
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    onCreateProfile({
      id: `p-${Date.now()}`,
      name: name.trim(),
      role,
      year,
      avatar,
    });
    setName('');
    setShowAdd(false);
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 grid place-items-center bg-[#2A2A45]/45 p-4 backdrop-blur-xs"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pilih atau cipta profil pengguna"
        className="animate-pop-in max-h-[86vh] w-full max-w-[460px] overflow-y-auto rounded-[30px] bg-gradient-to-b from-white to-[#F5F2FE] p-6 shadow-[var(--sh2)]"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[var(--ink)]">
            Profil Pembelajaran
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tetingkap profil"
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-[var(--mu)] shadow-[var(--sh)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-4 text-xs font-semibold text-[var(--mu)]">
          Setiap profil menyimpan kemajuan penguasaan, streak harian, dan sesi latihan secara berasingan.
        </p>

        <div className="space-y-2.5">
          {profiles.map((p) => {
            const isActive = p.id === activeProfileId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectProfile(p.id);
                  onClose();
                }}
                className={`flex w-full items-center gap-3 rounded-[20px] bg-white p-3 text-left shadow-[var(--sh)] transition-transform hover:-translate-y-0.5 ${
                  isActive ? 'ring-2 ring-[var(--vi)]' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl"
                  style={{ background: 'linear-gradient(140deg, #C9BEFB, #FFD3AC)' }}
                >
                  {p.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <b className="block truncate text-sm font-extrabold text-[var(--ink)]">{p.name}</b>
                  <small className="block text-[11px] font-bold text-[var(--mu)]">
                    {p.role} · Tahun {p.year}
                  </small>
                </div>
                {isActive && <Check className="h-4 w-4 text-[var(--vi)]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {!showAdd ? (
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-dashed border-[var(--l2)] bg-white text-xs font-extrabold text-[var(--v2)] hover:bg-[var(--vs)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Profil Baharu</span>
          </button>
        ) : (
          <form onSubmit={handleCreate} className="mt-4 space-y-3 rounded-[22px] bg-white p-4 shadow-[var(--sh)]">
            <label className="block">
              <span className="mb-1 block text-[11.5px] font-extrabold text-[var(--mu)]">
                Nama Murid / Guru *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Adam Hakim"
                className="h-10 w-full rounded-2xl border border-[var(--l2)] bg-[var(--s2)] px-3.5 text-sm font-semibold text-[var(--ink)]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="mb-1 block text-[11.5px] font-extrabold text-[var(--mu)]">Peranan</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'Murid' | 'Guru')}
                  className="h-10 w-full rounded-2xl border border-[var(--l2)] bg-[var(--s2)] px-3 text-xs font-bold text-[var(--ink)]"
                >
                  <option value="Murid">Murid</option>
                  <option value="Guru">Guru</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[11.5px] font-extrabold text-[var(--mu)]">Tahun</span>
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value) as YearLevel)}
                  className="h-10 w-full rounded-2xl border border-[var(--l2)] bg-[var(--s2)] px-3 text-xs font-bold text-[var(--ink)]"
                >
                  {[1, 2, 3, 4, 5, 6].map((y) => (
                    <option key={y} value={y}>
                      Tahun {y}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="mb-1.5 block text-[11.5px] font-extrabold text-[var(--mu)]">Avatar</span>
              <div className="flex flex-wrap gap-1.5">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatar(av)}
                    className={`grid h-9 w-9 place-items-center rounded-full text-lg ${
                      avatar === av ? 'bg-[var(--ms)] ring-2 ring-[var(--ma)]' : 'bg-[var(--s2)]'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="h-9 rounded-full px-3 text-xs font-extrabold text-[var(--mu)]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={name.trim().length < 2}
                className="h-9 rounded-full px-4 font-display text-xs font-bold text-[var(--pad)] disabled:opacity-50"
                style={{ background: 'var(--gp)' }}
              >
                Cipta Profil
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
