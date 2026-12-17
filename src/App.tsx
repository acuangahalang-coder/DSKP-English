import { useCallback, useEffect, useMemo, useState } from 'react';
import { DSKP_DECKS, createEmptyProgress } from './data/dskpDecks';
import { EXTRA_DSKP_DECKS, SUPER_MINDS_DECKS } from './data/superMindsDecks';
import { ClassroomView } from './components/ClassroomView';
import { DeckBuilderView } from './components/DeckBuilderView';
import { DeckDrawer } from './components/DeckDrawer';
import { ExploreView } from './components/ExploreView';
import { WaveBackdrop } from './components/MascotArt';
import { ProfileModal } from './components/ProfileModal';
import { ProgressView } from './components/ProgressView';
import { StudySession } from './components/StudySession';
import { ToastList } from './components/ToastList';
import { TopBar } from './components/TopBar';
import { SvgDefs } from './anim/Defs';
import type {
  AppState,
  Classroom,
  CurriculumSource,
  Deck,
  DeckSortOption,
  DeckStatusFilter,
  NavTab,
  Profile,
  ProfileProgress,
  StudyMode,
  ToastItem,
  YearLevel,
} from './types/vocab';
import { ensureProfileProgress, getInitialState, hushSpeech, saveAppState } from './utils/storage';
import { getStreakMilestoneStatus } from './utils/studyEngine';

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => getInitialState());
  const [activeTab, setActiveTab] = useState<NavTab>('explore');
  const [selectedYear, setSelectedYear] = useState<YearLevel | 'all' | 'custom'>('all');
  const [selectedCurriculum, setSelectedCurriculum] = useState<'all' | CurriculumSource>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeckStatusFilter>('all');
  const [sortBy, setSortBy] = useState<DeckSortOption>('year_asc');

  const [drawerDeckId, setDrawerDeckId] = useState<string | null>(null);
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null);
  const [activeStudy, setActiveStudy] = useState<{ deck: Deck; mode: StudyMode } | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const soundEnabled = appState.soundEnabled !== false;

  const notify = useCallback(
    (message: string, tone: 'success' | 'info' | 'error' = 'info') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const allDecks = useMemo(
    () => [...DSKP_DECKS, ...EXTRA_DSKP_DECKS, ...SUPER_MINDS_DECKS, ...appState.customDecks],
    [appState.customDecks]
  );

  const allWordsPool = useMemo(
    () => allDecks.flatMap((d) => d.words),
    [allDecks]
  );

  const activeProfile = useMemo(
    () =>
      appState.profiles.find((p) => p.id === appState.activeProfileId) ??
      appState.profiles[0],
    [appState.profiles, appState.activeProfileId]
  );

  const activeProgress = useMemo(
    () => ensureProfileProgress(appState, activeProfile.id),
    [appState, activeProfile.id]
  );

  const drawerDeck = useMemo(
    () => allDecks.find((d) => d.id === drawerDeckId) ?? null,
    [allDecks, drawerDeckId]
  );

  // Support ?autostart=1 query param by jumping right into the first deck's flashcard session
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && DSKP_DECKS.length > 0) {
      setActiveStudy({ deck: DSKP_DECKS[0], mode: 'flashcard' });
    }
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    if (!next) {
      hushSpeech();
    }
    setAppState((prev) => ({ ...prev, soundEnabled: next }));
    notify(next ? 'Audio sebutan diaktifkan.' : 'Audio sebutan dibisukan.', 'info');
  };

  const handleStartStudy = (deck: Deck, mode: StudyMode) => {
    setDrawerDeckId(null);
    setActiveStudy({ deck, mode });
  };

  const handleCompleteSession = (
    nextProgress: ProfileProgress,
    meta: { deckTitle: string; xpEarned: number; accuracy: number }
  ) => {
    const prevMilestone = getStreakMilestoneStatus(activeProgress.streakDays).currentMilestone?.days ?? 0;
    const nextMilestone = getStreakMilestoneStatus(nextProgress.streakDays).currentMilestone;

    setAppState((prev) => ({
      ...prev,
      progressByProfile: {
        ...prev.progressByProfile,
        [activeProfile.id]: nextProgress,
      },
    }));

    if (nextMilestone && nextMilestone.days > prevMilestone) {
      notify(
        `Tahniah! Pencapaian streak ${nextMilestone.days} hari (${nextMilestone.title}) dibuka!`,
        'success'
      );
    } else {
      notify(
        `Sesi ${meta.deckTitle} selesai (${meta.accuracy}% · +${meta.xpEarned} XP).`,
        'success'
      );
    }
  };

  const handleSaveCustomDeck = (deck: Deck) => {
    setAppState((prev) => {
      const exists = prev.customDecks.some((d) => d.id === deck.id);
      const nextCustom = exists
        ? prev.customDecks.map((d) => (d.id === deck.id ? deck : d))
        : [deck, ...prev.customDecks];
      return { ...prev, customDecks: nextCustom };
    });
    setEditingDeck(null);
    setActiveTab('explore');
    setSelectedYear('custom');
    setSelectedCurriculum('all');
    setSearchQuery('');
    setStatusFilter('all');
    notify(`Dek "${deck.title}" berjaya disimpan.`, 'success');
  };

  const handleImportCustomDecks = (decksToImport: Deck[]) => {
    if (decksToImport.length === 0) return;
    setAppState((prev) => ({
      ...prev,
      customDecks: [...decksToImport, ...prev.customDecks],
    }));
    notify(`${decksToImport.length} dek berjaya diimport.`, 'success');
  };

  const handleDeleteCustomDeck = (deck: Deck) => {
    const remainingCount = appState.customDecks.filter((d) => d.id !== deck.id).length;
    setAppState((prev) => ({
      ...prev,
      customDecks: prev.customDecks.filter((d) => d.id !== deck.id),
    }));
    if (editingDeck?.id === deck.id) {
      setEditingDeck(null);
    }
    if (selectedYear === 'custom' && remainingCount === 0) {
      setSelectedYear('all');
    }
    setDrawerDeckId(null);
    notify(`Dek "${deck.title}" telah dipadam.`, 'info');
  };

  const handleCreateClassroom = (classroom: Classroom) => {
    setAppState((prev) => ({
      ...prev,
      classrooms: [classroom, ...prev.classrooms],
    }));
    notify(`Kelas "${classroom.name}" (Kod: ${classroom.code}) berjaya dibina.`, 'success');
  };

  const handleJoinClassroom = (code: string): string | null => {
    const target = appState.classrooms.find((c) => c.code.toUpperCase() === code);
    if (!target) {
      notify(`Kod kelas "${code}" tidak ditemui.`, 'error');
      return null;
    }
    const alreadyIn = target.members.some(
      (m) => m.id === activeProfile.id || m.name.toLowerCase() === activeProfile.name.toLowerCase()
    );
    if (alreadyIn) {
      notify(`Anda sudah berada dalam kelas ${target.name}.`, 'info');
      return target.id;
    }
    setAppState((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) =>
        c.id === target.id
          ? {
              ...c,
              members: [
                ...c.members,
                {
                  id: activeProfile.id,
                  name: activeProfile.name,
                  avatar: activeProfile.avatar,
                  role: activeProfile.role,
                  masteredWords: Object.values(activeProgress.words).filter(
                    (w) => w.mastery >= 80
                  ).length,
                  xp: activeProgress.xp,
                },
              ],
            }
          : c
      ),
    }));
    notify(`Berjaya menyertai kelas ${target.name}!`, 'success');
    return target.id;
  };

  const handleSelectProfile = (profileId: string) => {
    setAppState((prev) => ({ ...prev, activeProfileId: profileId }));
    const chosen = appState.profiles.find((p) => p.id === profileId);
    if (chosen) notify(`Profil ditukar kepada ${chosen.name}.`, 'info');
  };

  const handleCreateProfile = (profile: Profile) => {
    setAppState((prev) => ({
      ...prev,
      activeProfileId: profile.id,
      profiles: [...prev.profiles, profile],
      progressByProfile: {
        ...prev.progressByProfile,
        [profile.id]: createEmptyProgress(),
      },
    }));
    notify(`Profil "${profile.name}" berjaya dicipta.`, 'success');
  };

  if (activeStudy) {
    return (
      <>
        <SvgDefs />
        <WaveBackdrop />
        <StudySession
          deck={activeStudy.deck}
          mode={activeStudy.mode}
          allWordsPool={allWordsPool}
          progress={activeProgress}
          soundEnabled={soundEnabled}
          onExit={() => setActiveStudy(null)}
          onCompleteSession={handleCompleteSession}
        />
        <ToastList toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen">
      <SvgDefs />
      <WaveBackdrop />

      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'builder') setEditingDeck(null);
        }}
        activeProfile={activeProfile}
        streakDays={activeProgress.streakDays}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
      />

      <main className="relative z-10 mx-auto max-w-[1080px] px-4 pb-28 pt-5">
        {activeTab === 'explore' && (
          <ExploreView
            decks={allDecks}
            progress={activeProgress}
            activeProfile={activeProfile}
            soundEnabled={soundEnabled}
            selectedYear={selectedYear}
            onSelectYear={setSelectedYear}
            selectedCurriculum={selectedCurriculum}
            onSelectCurriculum={setSelectedCurriculum}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onOpenDeck={(deck) => setDrawerDeckId(deck.id)}
            onStartMode={handleStartStudy}
            onCreateDeckClick={() => {
              setEditingDeck(null);
              setActiveTab('builder');
            }}
            onNotify={notify}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            decks={allDecks}
            progress={activeProgress}
            soundEnabled={soundEnabled}
            onPracticeDeck={handleStartStudy}
            onNotify={notify}
          />
        )}

        {activeTab === 'builder' && (
          <DeckBuilderView
            customDecks={appState.customDecks}
            editingDeck={editingDeck}
            activeProfileName={activeProfile.name}
            onSaveDeck={handleSaveCustomDeck}
            onImportDecks={handleImportCustomDecks}
            onCancelEdit={() => {
              setEditingDeck(null);
              setActiveTab('explore');
            }}
            onOpenDeck={(deck) => setDrawerDeckId(deck.id)}
            onDeleteDeck={handleDeleteCustomDeck}
            onNotify={notify}
          />
        )}

        {activeTab === 'classroom' && (
          <ClassroomView
            classrooms={appState.classrooms}
            allDecks={allDecks}
            activeProfile={activeProfile}
            activeMasteredWords={
              Object.values(activeProgress.words).filter((w) => w.mastery >= 80).length
            }
            activeXp={activeProgress.xp}
            onCreateClassroom={handleCreateClassroom}
            onJoinClassroom={handleJoinClassroom}
            onOpenDeck={(deck) => setDrawerDeckId(deck.id)}
            onNotify={notify}
          />
        )}
      </main>

      <DeckDrawer
        deck={drawerDeck}
        progress={activeProgress}
        soundEnabled={soundEnabled}
        onClose={() => setDrawerDeckId(null)}
        onStartMode={handleStartStudy}
        onEditCustomDeck={(deck) => {
          setDrawerDeckId(null);
          setEditingDeck(deck);
          setActiveTab('builder');
        }}
        onDeleteCustomDeck={handleDeleteCustomDeck}
        onNotify={notify}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        profiles={appState.profiles}
        activeProfileId={activeProfile.id}
        onClose={() => setIsProfileModalOpen(false)}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
      />

      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
