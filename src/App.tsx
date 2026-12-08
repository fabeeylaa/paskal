import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { JAKARTA_DESTINATIONS } from './data/destinations';
import { PASKAL_ACHIEVEMENTS } from './data/achievements';
import {
  Achievement,
  AppRoute,
  AppSettings,
  CollectedStamp,
  JournalEntry,
  JournalEntryInput,
  PasKalState,
  UserProfile,
} from './types/paskal';
import {
  collectStampForDestination,
  evaluateAchievements,
  getCollectedStamp,
} from './utils/stampHelpers';
import { api, ApiError, errorMessage, Pengguna } from './lib/api';
import { useLocalStorage } from './hooks/useLocalStorage';
import { usePasKalData } from './hooks/usePasKalData';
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

interface AppProps {
  pengguna: Pengguna;
  onPenggunaChange: (pengguna: Pengguna) => void;
  onLogout: () => void;
  onSessionExpired: () => void;
}

/** Pengaturan tampilan disimpan per perangkat (bukan di database). */
const SETTINGS_STORAGE_KEY = 'paskal_pengaturan_v1';
const DEFAULT_SETTINGS: AppSettings = { demoMode: false, reduceMotion: false };

function sortJournal(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => Date.parse(b.visitedAt) - Date.parse(a.visitedAt));
}

export default function App({ pengguna, onPenggunaChange, onLogout, onSessionExpired }: AppProps) {
  const { data, setData, status: dataStatus, error: dataError, reload } = usePasKalData(onSessionExpired);
  const [settings, setSettings] = useLocalStorage<AppSettings>(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS);
  const [route, setRoute] = useState<AppRoute>('passport');
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>(
    JAKARTA_DESTINATIONS[0].id
  );
  const [stampModal, setStampModal] = useState<ActiveStampModalState | null>(null);
  const [journalDraftDestinationId, setJournalDraftDestinationId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<number | undefined>(undefined);
  const stampInFlight = useRef(false);

  // Profil diambil dari akun; lencana dihitung ulang dari cap yang tersimpan.
  const state: PasKalState = useMemo(() => {
    const profile: UserProfile = {
      name: pengguna.nama,
      originCity: pengguna.kotaAsal,
      passportNumber: pengguna.nomorPaspor,
      issuedAt: pengguna.dibuatPada,
    };
    return {
      profile,
      stamps: data.stamps,
      journal: data.journal,
      unlockedAchievementIds: evaluateAchievements(data.stamps),
      settings: { ...DEFAULT_SETTINGS, ...settings },
    };
  }, [pengguna, data.stamps, data.journal, settings]);

  const { coords, status: geoStatus, errorMessage: geoError, requestLocation } = useGeolocation();
  const effectiveReduceMotion = useReducedMotion(state.settings.reduceMotion);

  useEffect(() => {
    document.body.dataset.route = route;
    document.body.dataset.stamps = String(state.stamps.length);
    document.body.dataset.reduceMotion = String(effectiveReduceMotion);
  }, [route, state.stamps.length, effectiveReduceMotion]);

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4000);
  }, []);

  /** 401 = sesi habis → kembali ke halaman Masuk. Selain itu tampilkan pesan. */
  const reportError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) onSessionExpired();
      else showNotice(errorMessage(err));
    },
    [onSessionExpired, showNotice]
  );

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
    async (destinationId: string) => {
      if (stampInFlight.current) return;
      const result = collectStampForDestination(state, destinationId);
      if (!result.added || !result.newStamp) return;

      stampInFlight.current = true;
      try {
        const { newStamp } = result;
        const saved = await api.cap.tambah({
          destinationId,
          rotationDeg: newStamp.rotationDeg,
          offsetX: newStamp.offsetX,
          offsetY: newStamp.offsetY,
          inkOpacity: newStamp.inkOpacity,
          verifiedViaDemo: newStamp.verifiedViaDemo,
        });
        setData((prev) => ({
          ...prev,
          stamps: [...prev.stamps.filter((s) => s.destinationId !== destinationId), saved.cap],
          journal: sortJournal([saved.catatan, ...prev.journal]),
        }));
        const newlyUnlocked = PASKAL_ACHIEVEMENTS.filter((a) =>
          result.newlyUnlockedAchievementIds.includes(a.id)
        );
        setStampModal({
          destinationId,
          stamp: saved.cap,
          unlockedAchievements: newlyUnlocked,
        });
      } catch (err) {
        reportError(err);
        if (err instanceof ApiError && err.status === 409) void reload();
      } finally {
        stampInFlight.current = false;
      }
    },
    [state, setData, reportError, reload]
  );

  const handleUpdateProfile = useCallback(
    async (nextProfile: Partial<UserProfile>) => {
      try {
        const { pengguna: updated } = await api.auth.ubahProfil({
          nama: nextProfile.name ?? pengguna.nama,
          kotaAsal: nextProfile.originCity ?? pengguna.kotaAsal,
        });
        onPenggunaChange(updated);
      } catch (err) {
        reportError(err);
        throw err;
      }
    },
    [pengguna, onPenggunaChange, reportError]
  );

  const handleUpdateSettings = useCallback(
    (nextSettings: Partial<AppSettings>) => {
      setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...nextSettings }));
    },
    [setSettings]
  );

  const handleToggleFavorite = useCallback(
    async (destinationId: string) => {
      const wasFavorite = data.favoriteIds.includes(destinationId);
      const apply = (fav: boolean) =>
        setData((prev) => ({
          ...prev,
          favoriteIds: fav
            ? [...prev.favoriteIds.filter((id) => id !== destinationId), destinationId]
            : prev.favoriteIds.filter((id) => id !== destinationId),
        }));
      apply(!wasFavorite); // langsung berubah di layar, lalu disimpan ke server
      try {
        if (wasFavorite) await api.favorit.hapus(destinationId);
        else await api.favorit.tambah(destinationId);
      } catch (err) {
        apply(wasFavorite);
        reportError(err);
      }
    },
    [data.favoriteIds, setData, reportError]
  );

  const handleCreateJournalEntry = useCallback(
    async (input: JournalEntryInput) => {
      try {
        const { catatan } = await api.catatan.tambah(input);
        setData((prev) => ({ ...prev, journal: sortJournal([catatan, ...prev.journal]) }));
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) onSessionExpired();
        throw err;
      }
    },
    [setData, onSessionExpired]
  );

  const handleUpdateJournalEntry = useCallback(
    async (entryId: string, input: JournalEntryInput) => {
      try {
        const { catatan } = await api.catatan.ubah(entryId, input);
        setData((prev) => ({
          ...prev,
          journal: sortJournal(prev.journal.map((e) => (e.id === entryId ? catatan : e))),
        }));
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) onSessionExpired();
        throw err;
      }
    },
    [setData, onSessionExpired]
  );

  const handleDeleteJournalEntry = useCallback(
    async (entryId: string) => {
      try {
        await api.catatan.hapus(entryId);
        setData((prev) => ({ ...prev, journal: prev.journal.filter((e) => e.id !== entryId) }));
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) onSessionExpired();
        throw err;
      }
    },
    [setData, onSessionExpired]
  );

  const handleWriteJournalFor = useCallback(
    (destinationId: string) => {
      setJournalDraftDestinationId(destinationId);
      navigateTo('journal');
    },
    [navigateTo]
  );

  const handleResetAllData = useCallback(async () => {
    try {
      await Promise.all([api.cap.hapusSemua(), api.catatan.hapusSemua(), api.favorit.hapusSemua()]);
      setData({ stamps: [], journal: [], favoriteIds: [] });
      setStampModal(null);
      showNotice('Semua cap, catatan, dan favorit sudah dihapus.');
    } catch (err) {
      reportError(err);
      void reload();
    }
  }, [setData, showNotice, reportError, reload]);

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
        {dataStatus !== 'ready' ? (
          <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
            {dataStatus === 'loading' ? (
              <p role="status" className="text-sm text-[#6B7280]">
                Mengambil isi paspormu…
              </p>
            ) : (
              <div className="card-smooth w-full p-6">
                <p className="font-bold text-[#14161C]">Paspor belum bisa dimuat</p>
                <p className="mt-2 text-sm text-[#6B7280]">{dataError}</p>
                <button type="button" onClick={() => void reload()} className="pill-btn pill-btn-primary mt-5">
                  Coba Lagi
                </button>
              </div>
            )}
          </div>
        ) : (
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
              favoriteIds={data.favoriteIds}
              onToggleFavorite={handleToggleFavorite}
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
              isFavorite={data.favoriteIds.includes(activeDestination.id)}
              onToggleFavorite={() => handleToggleFavorite(activeDestination.id)}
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
              email={pengguna.email}
              onLogout={onLogout}
            />
          )}
        </PageTransition>
        )}
      </main>

      {notice && (
        <div
          role="alert"
          className="fixed inset-x-4 bottom-24 z-[60] mx-auto max-w-md rounded-2xl bg-[#14161C] px-4 py-3 text-center text-sm font-medium text-white shadow-lg md:bottom-8"
        >
          {notice}
        </div>
      )}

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
