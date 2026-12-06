import { useMemo, useRef, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Achievement, AppRoute, CollectedStamp, Destination, UserProfile } from '../types/paskal';
import { PASSPORT_TOTAL_SPREADS, formatIndonesianDate } from '../utils/stampHelpers';
import { PassportScene } from '../components/Passport/PassportScene';
import { PassportStamp } from '../components/Passport/PassportStamp';
import { DestinationVisual } from '../components/DestinationVisual';
import { StampProgressStrip } from '../components/Paper/StampProgressStrip';
import { useBrandFontReady } from '../hooks/useBrandFontReady';
import {
  InkArrowIcon,
  InkCheckNibIcon,
  InkChevronIcon,
  InkCompassRoseIcon,
  InkPassportIcon,
  InkPinMarkerIcon,
} from '../components/InkIcons';

interface HomePageProps {
  profile: UserProfile;
  destinations: Destination[];
  stamps: CollectedStamp[];
  achievements: Achievement[];
  unlockedAchievementIds: string[];
  reduceMotion: boolean;
  onGoToExplore: () => void;
  onSelectDestination: (destinationId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const HOME_CATEGORIES = ['Semua', 'Sejarah', 'Kuliner', 'Belanja', 'Budaya', 'Taman'] as const;
type HomeCategory = (typeof HOME_CATEGORIES)[number];

export const FAVORITES_STORAGE_KEY = 'paskal-favorites';

const SPREAD_LABELS = [
  'Halaman 1–2 · Identitas & Batavia',
  'Halaman 3–4 · Pasar & Pecinan',
  'Halaman 5–6 · Kota & Budaya',
];

export function HomePage({
  profile,
  destinations,
  stamps,
  achievements,
  unlockedAchievementIds,
  reduceMotion,
  onGoToExplore,
  onSelectDestination,
  onNavigate,
}: HomePageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<HomeCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteIds, setFavoriteIds] = useLocalStorage<string[]>(FAVORITES_STORAGE_KEY, []);
  const destinationsSectionRef = useRef<HTMLElement>(null);

  const isFiltering = activeCategory !== 'Semua' || searchQuery.trim() !== '';

  const listedDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = destinations.filter((d) => {
      if (activeCategory !== 'Semua' && d.category !== activeCategory) return false;
      if (!q) return true;
      return [d.name, d.area, d.category, d.shortSubtitle]
        .some((field) => field.toLowerCase().includes(q));
    });
    return isFiltering ? filtered : filtered.slice(0, 6);
  }, [destinations, activeCategory, searchQuery, isFiltering]);

  const scrollToDestinations = () => {
    destinationsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleFavorite = (destinationId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(destinationId)
        ? prev.filter((id) => id !== destinationId)
        : [...prev, destinationId]
    );
  };
  const [spreadIndex, setSpreadIndex] = useState(0);

  const visibleDestinations = isOpen
    ? spreadIndex === 0
      ? destinations.slice(0, 2)
      : spreadIndex === 1
      ? destinations.slice(2, 6)
      : destinations.slice(6, 10)
    : destinations;

  const featuredDest = visibleDestinations[0] ?? destinations[0];
  const ticketDests = visibleDestinations.slice(1, 3);
  const indexDests = visibleDestinations.slice(3);

  const stampMap = new Map(stamps.map((s) => [s.destinationId, s]));
  const brandFontReady = useBrandFontReady();
  const featuredStamp = stampMap.get(featuredDest.id);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Header: Lokasi, Bell, Profile */}
      <header className="mb-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-brand text-3xl font-bold text-[#14161C] sm:text-4xl">PasKal</h1>
            <p className="mt-1 text-sm text-[#6B7280]">Setiap tempat punya cerita</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFFFF] text-[#6B7280] shadow-sm hover:text-accent hover:shadow-md hover:scale-105 transition-all"
              aria-label="Notifikasi"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-sm hover:bg-accent-dark hover:shadow-md hover:scale-105 transition-all"
              aria-label="Profil"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Location & Search */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-full bg-[#FFFFFF] px-4 py-2 shadow-sm">
            <span className="text-sm font-medium text-[#14161C]">Jakarta</span>
            <svg className="h-4 w-4 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <button
            type="button"
            onClick={onGoToExplore}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-sm hover:bg-accent-dark hover:scale-105 transition-all"
            aria-label="Filter di peta"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          </button>
        </div>

        {/* Search Bar */}
        <form
          role="search"
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            scrollToDestinations();
          }}
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Cari tempat"
            placeholder="Cari tempat, kuliner, atau landmark..."
            className="w-full rounded-full border-0 border-b-2 border-[#E5E7EB] bg-[#FFFFFF] py-3 pl-4 pr-12 text-sm text-[#14161C] placeholder-[#9CA3AF] focus:border-accent focus:outline-none focus:ring-0 shadow-sm"
          />
          <button type="submit" aria-label="Cari" className="absolute right-4 top-3.5 text-[#9CA3AF] hover:text-accent">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </form>

        {/* Category Chips */}
        <div className="-mx-2 mt-3 overflow-x-auto px-2 pt-1 pb-3 scrollbar-hide">
          <div className="flex gap-2">
            {HOME_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveCategory(category);
                    scrollToDestinations();
                  }}
                  className={`category-chip whitespace-nowrap ${
                    active ? 'category-chip-active' : 'category-chip-default'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 3D Passport Section */}
      <section aria-label="Paspor Interaktif 3D" className="mb-8">
        <div className="card-soft relative overflow-hidden border border-[#E5E7EB]">
          <div className="h-[320px] w-full sm:h-[400px] lg:h-[460px]">
            <PassportScene
              isOpen={isOpen}
              spreadIndex={spreadIndex}
              onToggleOpen={() => setIsOpen((prev) => !prev)}
              onChangeSpread={setSpreadIndex}
              profile={profile}
              destinations={destinations}
              collectedStamps={stamps}
              reduceMotion={reduceMotion}
            />
          </div>

          {/* Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="pill-btn pill-btn-primary"
              >
                {isOpen ? (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Tutup</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h4l2 3h6l2-3h4" />
                    </svg>
                    <span>Buka</span>
                  </>
                )}
              </button>
            </div>

            {isOpen && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpreadIndex((i) => Math.max(0, i - 1))}
                  disabled={spreadIndex === 0}
                  className="pill-btn pill-btn-outline disabled:opacity-50"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Sebelumnya</span>
                </button>

                <span className="text-xs font-medium text-[#6B7280]">
                  {SPREAD_LABELS[spreadIndex]}
                </span>

                <button
                  type="button"
                  onClick={() => setSpreadIndex((i) => Math.min(PASSPORT_TOTAL_SPREADS - 1, i + 1))}
                  disabled={spreadIndex === PASSPORT_TOTAL_SPREADS - 1}
                  className="pill-btn pill-btn-outline disabled:opacity-50"
                >
                  <span>Berikutnya</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}

            {!isOpen && (
              <button
                type="button"
                onClick={onGoToExplore}
                className="pill-btn pill-btn-primary"
              >
                <InkCompassRoseIcon className="h-4 w-4" />
                <span>Peta</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section ref={destinationsSectionRef} aria-label="Destinasi Populer" className="mb-8 scroll-mt-20">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-brand text-xl font-bold text-[#14161C]">Destinasi Populer</h2>
          <button
            type="button"
            onClick={onGoToExplore}
            className="text-sm font-semibold text-accent hover:text-accent-dark"
          >
            Lihat semua
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listedDestinations.length === 0 && (
            <p className="col-span-full rounded-3xl bg-[#FFFFFF] p-6 text-center text-sm text-[#6B7280]">
              Belum ada tempat yang cocok. Coba kata kunci atau kategori lain.
            </p>
          )}
          {listedDestinations.map((dest) => {
            const collected = stampMap.get(dest.id);
            const isFavorite = favoriteIds.includes(dest.id);
            return (
              <div
                key={dest.id}
                role="link"
                tabIndex={0}
                onClick={() => onSelectDestination(dest.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDestination(dest.id);
                  }
                }}
                className="card-smooth lift cursor-pointer flex flex-col overflow-hidden text-left"
              >
                {/* Illustrated dome scene */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-accent/5" />
                  <DestinationVisual destination={dest} className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  
                  {/* Rating pill */}
                  <div className="absolute left-3 top-3">
                    <div className="rating-pill">
                      <svg className="h-3.5 w-3.5 star" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span>4.8</span>
                    </div>
                  </div>

                  {/* Heart button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(dest.id);
                    }}
                    onKeyDown={(e) => e.stopPropagation()}
                    aria-pressed={isFavorite}
                    className={`absolute right-3 top-3 heart-btn ${isFavorite ? 'active' : ''}`}
                    aria-label={isFavorite ? 'Hapus dari simpanan' : 'Simpan'}
                  >
                    <svg className="h-4 w-4" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>

                  {/* Collected stamp overlay */}
                  {collected && (
                    <div className="absolute -bottom-2 -right-2 h-16 w-16 rotate-12">
                      <PassportStamp destination={dest} collected={collected} size={64} />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-accent">
                      {dest.category}
                    </span>
                    <span className="h-px w-1 bg-[#E5E7EB]" />
                    <span className="text-[10px] text-[#6B7280]">{dest.area}</span>
                  </div>
                  <h3 className="font-bold text-[#14161C] mb-1">{dest.name}</h3>
                  <p className="text-sm text-[#6B7280] line-clamp-2 mb-3 flex-1">
                    {dest.shortSubtitle}
                  </p>

                  {/* Date/Status */}
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className={collected ? 'text-accent' : 'text-[#9CA3AF]'}>
                      {collected ? 'Sudah dicap' : 'Belum dicap'}
                    </span>
                    <span className="flex items-center gap-1 text-accent hover:underline">
                      Lihat detail
                      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* My Progress Strip */}
      <section aria-label="Progress Pengecapan" className="mb-8">
        <div className="card-soft p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-[#14161C]">Kemajuanmu</h3>
            <span className="text-xs font-semibold text-accent">
              {stamps.length} dari {destinations.length} tempat
            </span>
          </div>
          <StampProgressStrip
            destinations={destinations}
            stamps={stamps}
            onSelectDestination={onSelectDestination}
            compact
          />
        </div>
      </section>
    </div>
  );
}
