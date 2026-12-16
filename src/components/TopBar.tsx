import { BarChart3, BookOpen, GraduationCap, PlusCircle } from 'lucide-react';
import type { NavTab, Profile } from '../types/vocab';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeProfile: Profile;
  onOpenProfileModal: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof BookOpen }> = [
  { id: 'explore', label: 'Teroka', icon: BookOpen },
  { id: 'progress', label: 'Kemajuan', icon: BarChart3 },
  { id: 'builder', label: 'Cipta Dek', icon: PlusCircle },
  { id: 'classroom', label: 'Kelas', icon: GraduationCap },
];

export function TopBar({
  activeTab,
  onSelectTab,
  activeProfile,
  onOpenProfileModal,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--ln)] bg-[#FFF6EC]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-[1100px] items-center justify-between gap-4 px-4">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => onSelectTab('explore')}
            className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-[12px] text-lg text-white shadow-sm"
              style={{ background: 'var(--g)' }}
            >
              📘
            </span>
            <span
              className="font-display text-lg font-extrabold tracking-tight"
              style={{
                background: 'var(--g)',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
              }}
            >
              DSKp English
            </span>
          </button>

          {/* Zone 2: Desktop Nav Links */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13.5px] font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)] ${
                    isActive
                      ? 'bg-white text-[var(--v2)] shadow-[var(--sh)]'
                      : 'text-[var(--mu)] hover:bg-white/60 hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Active Profile Switcher */}
          <button
            type="button"
            onClick={onOpenProfileModal}
            aria-label={`Tukar profil aktif (${activeProfile.name})`}
            className="flex h-10 shrink-0 items-center gap-2 rounded-[13px] border border-[var(--ln)] bg-white py-1 pl-1 pr-3 shadow-[var(--sh)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-[10px] text-base"
              style={{ background: 'var(--g)' }}
            >
              {activeProfile.avatar}
            </span>
            <span className="text-left leading-tight">
              <span className="block max-w-[110px] truncate text-xs font-extrabold text-[var(--ink)]">
                {activeProfile.name}
              </span>
              <span className="block text-[10px] font-bold text-[var(--mu)]">
                {activeProfile.role} · T{activeProfile.year}
              </span>
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Nav (compact <= 60px) */}
      <nav
        aria-label="Navigasi mudah alih"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 gap-1 border-t border-[var(--ln)] bg-[#FFF6EC]/95 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-bold transition-colors ${
                isActive ? 'bg-white text-[var(--v2)] shadow-sm' : 'text-[var(--mu)]'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
