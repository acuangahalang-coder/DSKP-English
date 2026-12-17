import { BarChart3, GraduationCap, Home, PlusCircle, Volume2, VolumeX } from 'lucide-react';
import type { NavTab, Profile } from '../types/vocab';
import { PIXAR_MASCOTS } from '../utils/pixarArt';
import { PixarIllustration } from './MascotArt';

interface TopBarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeProfile: Profile;
  streakDays: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenProfileModal: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
  { id: 'explore', label: 'Teroka', icon: Home },
  { id: 'classroom', label: 'Kelas', icon: GraduationCap },
  { id: 'progress', label: 'Kemajuan', icon: BarChart3 },
  { id: 'builder', label: 'Cipta Dek', icon: PlusCircle },
];

export function TopBar({
  activeTab,
  onSelectTab,
  activeProfile,
  streakDays,
  soundEnabled,
  onToggleSound,
  onOpenProfileModal,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/60 bg-[#E9E5FA]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[56px] max-w-[1080px] items-center justify-between gap-3 px-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('explore')}
            className="flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center overflow-hidden rounded-[13px] shadow-[var(--sh)]"
              style={{ background: 'linear-gradient(140deg, #8E7FF5, #FFB877)' }}
            >
              <PixarIllustration
                src={PIXAR_MASCOTS.star.src}
                fallbackSvgKey={PIXAR_MASCOTS.star.fallbackSvgKey}
                alt=""
                fallbackEmoji="⭐"
                eager
                className="h-7 w-7 bg-transparent"
              />
            </span>
            <span className="font-display text-[18px] font-extrabold tracking-tight text-[var(--ink)]">
              DSKp English
            </span>
          </button>

          {/* Right Controls: Streak, Sound Toggle, Profile Pill */}
          <div className="flex items-center gap-2">
            {streakDays > 0 && (
              <span
                aria-label={`Streak ${streakDays} hari`}
                className="hidden sm:inline-flex h-8 items-center gap-1 rounded-full bg-[var(--as)] px-3 text-[11.5px] font-extrabold text-[var(--ad)] shadow-xs"
              >
                <span aria-hidden="true">🔥</span>
                <span className="tabular-nums">{streakDays} hari</span>
              </span>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Bisukan audio sebutan' : 'Hidupkan audio sebutan'}
              title={soundEnabled ? 'Audio aktif' : 'Audio dibisukan'}
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-full shadow-[var(--sh)] transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)] ${
                soundEnabled
                  ? 'text-[#3A2A16]'
                  : 'bg-white text-[var(--mu)]'
              }`}
              style={
                soundEnabled
                  ? { background: 'linear-gradient(140deg, var(--pa), var(--pa2))' }
                  : undefined
              }
            >
              {soundEnabled ? (
                <Volume2 className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenProfileModal}
              aria-label={`Tukar profil aktif (${activeProfile.name})`}
              className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-white py-1 pl-1 pr-1.5 sm:pr-3.5 shadow-[var(--sh)] transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vi)]"
            >
              <span
                aria-hidden="true"
                className="grid h-8 w-8 place-items-center rounded-full text-base"
                style={{ background: 'linear-gradient(140deg, #C9BEFB, #FFD3AC)' }}
              >
                {activeProfile.avatar}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-[104px] truncate text-xs font-extrabold text-[var(--ink)]">
                  {activeProfile.name}
                </span>
                <span className="block text-[9.5px] font-bold text-[var(--mu)]">
                  {activeProfile.role} · T{activeProfile.year}
                </span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Floating Dark Pill Dock Navigation (matches reference screenshot) */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[var(--nav)] p-1.5 shadow-[0_18px_36px_-12px_rgb(42_42_69_/_0.58)]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              title={item.label}
              className={`flex h-11 items-center justify-center gap-1.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pa)] ${
                isActive
                  ? 'px-4 text-[#3A2A16] shadow-[0_6px_16px_-6px_rgb(255_184_119_/_0.88)]'
                  : 'w-11 md:w-auto md:px-3.5 text-[#CFC9EE] hover:bg-white/10 hover:text-white'
              }`}
              style={
                isActive
                  ? { background: 'linear-gradient(140deg, var(--pa), var(--pa2))' }
                  : undefined
              }
            >
              <Icon className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
              <span
                className={`font-display text-[13px] font-bold whitespace-nowrap ${
                  isActive ? 'inline' : 'hidden md:inline'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
