import { useCallback, useEffect, useMemo, useState } from 'react';
import { JAKARTA_DESTINATIONS } from './data/destinations';
import { PASKAL_ACHIEVEMENTS } from './data/achievements';
import {
  Achievement,
  AppRoute,
  AppSettings,
  CollectedStamp,
  JournalEntryInput,
  PasKalState,
  UserProfile,
} from './types/paskal';
import {
  collectStampForDestination,
  createInitialPasKalState,
  getCollectedStamp,
  PASKAL_STORAGE_KEY,
} from './utils/stampHelpers';
import { createJournalEntry, deleteJournalEntry, updateJournalEntry } from './utils/journalCrud';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useGeolocation } from './hooks/useGeolocation';
import { useReducedMotion } from './hooks/useReducedMotion';
import { Header } from './components/Layout/Header';
import { BottomNavigation } from './components/Layout/BottomNavigation';
import { PageTransition } from './components/Layout/PageTransition';
import { StampAnimation } from './components/Stamp/StampAnimation';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { CollectionPage } from './pages/CollectionPage';
import { JournalPage } from './pages/JournalPage';
import { ProfilePage } from './pages/ProfilePage';

interface ActiveStampModalState {
  destinationId: string;
  stamp: CollectedStamp;
  unlockedAchievements: Achievement[];
}

export default function App() {
  const [state, setState] = useLocalStorage<PasKalState>(PASKAL_STORAGE_KEY, () =>
    createInitialPasKalState(false)
  );
  const [route, setRoute] = useState<AppRoute>('passport');
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>(
    JAKARTA_DESTINATIONS[0].id
  );
  const [stampModal, setStampModal] = useState<ActiveStampModalState | null>(null);
  const [journalDraftDestinationId, setJournalDraftDestinationId] = useState<string | null>(null);

  const { coords, status: geoStatus, errorMessage: geoError, requestLocation } = useGeolocation();
  const effectiveReduceMotion = useReducedMotion(state.settings.reduceMotion);

  useEffect(() => {
    document.body.dataset.route = route;
    document.body.dataset.stamps = String(state.stamps.length);
    document.body.dataset.reduceMotion = String(effectiveReduceMotion);
  }, [route, state.stamps.length, effectiveReduceMotion]);

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleSelectDestination = useCallback((destinationId: string) => {
    setSelectedDestinationId(destinationId);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleStampHere = useCallback(
    (destinationId: string) => {
      const result = collectStampForDestination(state, destinationId);
      if (!result.added || !result.newStamp) return;

      setState(result.nextState);
      const newlyUnlocked = PASKAL_ACHIEVEMENTS.filter((a) =>
        result.newlyUnlockedAchievementIds.includes(a.id)
      );
      setStampModal({
        destinationId,
        stamp: result.newStamp,
        unlockedAchievements: newlyUnlocked,
      });
    },
    [state, setState]
  );

  const handleUpdateProfile = useCallback(
    (nextProfile: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...nextProfile },
      }));
    },
    [setState]
  );

  const handleUpdateSettings = useCallback(
    (nextSettings: Partial<AppSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...nextSettings },
      }));
    },
    [setState]
  );

  const handleCreateJournalEntry = useCallback(
    (input: JournalEntryInput) => setState((prev) => createJournalEntry(prev, input).nextState),
    [setState]
  );

  const handleUpdateJournalEntry = useCallback(
    (entryId: string, input: JournalEntryInput) =>
      setState((prev) => updateJournalEntry(prev, entryId, input)),
    [setState]
  );

  const handleDeleteJournalEntry = useCallback(
    (entryId: string) => setState((prev) => deleteJournalEntry(prev, entryId)),
    [setState]
  );

  const handleWriteJournalFor = useCallback(
    (destinationId: string) => {
      setJournalDraftDestinationId(destinationId);
      navigateTo('journal');
    },
    [navigateTo]
  );

  const handleResetAllData = useCallback(() => {
    setState(createInitialPasKalState(state.settings.reduceMotion));
    setStampModal(null);
  }, [setState, state.settings.reduceMotion]);

  const activeDestination = useMemo(
    () =>
      JAKARTA_DESTINATIONS.find((d) => d.id === selectedDestinationId) ??
      JAKARTA_DESTINATIONS[0],
    [selectedDestinationId]
  );

  const modalDestination = useMemo(
    () =>
      stampModal
        ? JAKARTA_DESTINATIONS.find((d) => d.id === stampModal.destinationId) ?? null
        : null,
    [stampModal]
  );

  return (
    <div className="min-h-screen bg-[#F4F1E6] text-[#14161C]">
      <Header
        currentRoute={route}
        collectedCount={state.stamps.length}
        totalCount={JAKARTA_DESTINATIONS.length}
        demoMode={state.settings.demoMode}
        onNavigate={navigateTo}
      />

      <main className="min-h-[calc(100vh-3.5rem)]">
        <PageTransition routeKey={`${route}-${selectedDestinationId}`} reduceMotion={effectiveReduceMotion}>
          {route === 'passport' && (
            <HomePage
              profile={state.profile}
              destinations={JAKARTA_DESTINATIONS}
              stamps={state.stamps}
              achievements={PASKAL_ACHIEVEMENTS}
              unlockedAchievementIds={state.unlockedAchievementIds}
              reduceMotion={effectiveReduceMotion}
              onGoToExplore={() => navigateTo('explore')}
              onSelectDestination={handleSelectDestination}
              onNavigate={navigateTo}
            />
          )}

          {route === 'explore' && (
            <ExplorePage
              destinations={JAKARTA_DESTINATIONS}
              stamps={state.stamps}
              userCoords={coords}
              geoStatus={geoStatus}
              geoError={geoError}
              onRequestLocation={requestLocation}
              onSelectDestination={handleSelectDestination}
            />
          )}

          {route === 'detail' && (
            <DestinationDetailPage
              destination={activeDestination}
              collectedStamp={getCollectedStamp(state.stamps, activeDestination.id)}
              userCoords={coords}
              geoStatus={geoStatus}
              geoError={geoError}
              demoMode={state.settings.demoMode}
              onToggleDemoMode={(enabled) => handleUpdateSettings({ demoMode: enabled })}
              onRequestLocation={requestLocation}
              onStampHere={handleStampHere}
              onBackToExplore={() => navigateTo('explore')}
              onGoToPassport={() => navigateTo('passport')}
              journalCount={state.journal.filter((e) => e.destinationId === activeDestination.id).length}
              onWriteJournal={() => handleWriteJournalFor(activeDestination.id)}
            />
          )}

          {route === 'collections' && (
            <CollectionPage
              achievements={PASKAL_ACHIEVEMENTS}
              unlockedAchievementIds={state.unlockedAchievementIds}
              reduceMotion={effectiveReduceMotion}
            />
          )}

          {route === 'journal' && (
            <JournalPage
              destinations={JAKARTA_DESTINATIONS}
              stamps={state.stamps}
              journal={state.journal}
              draftDestinationId={journalDraftDestinationId}
              onDraftConsumed={() => setJournalDraftDestinationId(null)}
              onCreateEntry={handleCreateJournalEntry}
              onUpdateEntry={handleUpdateJournalEntry}
              onDeleteEntry={handleDeleteJournalEntry}
              onGoToExplore={() => navigateTo('explore')}
              onSelectDestination={handleSelectDestination}
            />
          )}

          {route === 'profile' && (
            <ProfilePage
              profile={state.profile}
              settings={state.settings}
              totalStamps={state.stamps.length}
              totalDestinations={JAKARTA_DESTINATIONS.length}
              unlockedAchievementsCount={state.unlockedAchievementIds.length}
              onUpdateProfile={handleUpdateProfile}
              onUpdateSettings={handleUpdateSettings}
              onResetAllData={handleResetAllData}
            />
          )}
        </PageTransition>
      </main>

      <BottomNavigation currentRoute={route} onNavigate={navigateTo} />

      {stampModal && modalDestination && (
        <StampAnimation
          destination={modalDestination}
          stamp={stampModal.stamp}
          unlockedAchievements={stampModal.unlockedAchievements}
          reduceMotion={effectiveReduceMotion}
          onGoToPassport={() => {
            setStampModal(null);
            navigateTo('passport');
          }}
          onClose={() => setStampModal(null)}
        />
      )}
    </div>
  );
}
