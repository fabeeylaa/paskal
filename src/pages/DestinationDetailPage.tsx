import { CollectedStamp, Destination } from '../types/paskal';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { FAVORITES_STORAGE_KEY } from './HomePage';
import { GeolocationCoords, GeolocationStatus } from '../hooks/useGeolocation';
import {
  calculateDistanceMeters,
  formatDistanceIndonesian,
  isWithinStampRadius,
  STAMP_VERIFICATION_RADIUS_METERS,
} from '../utils/calculateDistance';
import { formatIndonesianDateTime } from '../utils/stampHelpers';
import { DestinationVisual } from '../components/DestinationVisual';
import { PassportStamp } from '../components/Passport/PassportStamp';
import {
  InkArrowIcon,
  InkCheckNibIcon,
  InkCrosshairIcon,
  InkPassportIcon,
  InkPinMarkerIcon,
  InkStampSealIcon,
} from '../components/InkIcons';

interface DestinationDetailPageProps {
  destination: Destination;
  collectedStamp?: CollectedStamp;
  userCoords: GeolocationCoords | null;
  geoStatus: GeolocationStatus;
  geoError: string | null;
  demoMode: boolean;
  onToggleDemoMode: (enabled: boolean) => void;
  onRequestLocation: () => void;
  onStampHere: (destinationId: string) => void;
  onBackToExplore: () => void;
  onGoToPassport: () => void;
  journalCount: number;
  onWriteJournal: () => void;
}

export function DestinationDetailPage({
  destination,
  collectedStamp,
  userCoords,
  geoStatus,
  geoError,
  demoMode,
  onToggleDemoMode,
  onRequestLocation,
  onStampHere,
  onBackToExplore,
  onGoToPassport,
  journalCount,
  onWriteJournal,
}: DestinationDetailPageProps) {
  const distanceMeters = userCoords
    ? calculateDistanceMeters(
        userCoords.lat,
        userCoords.lng,
        destination.coordinates.lat,
        destination.coordinates.lng
      )
    : null;

  const withinRadius = isWithinStampRadius(distanceMeters, STAMP_VERIFICATION_RADIUS_METERS);
  const canStamp = !collectedStamp && (withinRadius || demoMode);
  // Lokasi belum diketahui: tombol utama dipakai untuk meminta izin GPS dulu.
  const needsLocation = !collectedStamp && !demoMode && !userCoords;
  const isLocating = geoStatus === 'loading';
  const mainButtonEnabled = canStamp || (needsLocation && !isLocating);
  const handleMainButton = () => {
    if (canStamp) onStampHere(destination.id);
    else if (needsLocation) onRequestLocation();
  };
  const mainButtonLabel = canStamp
    ? 'Cap Sekarang'
    : isLocating
    ? 'Mencari Lokasi…'
    : needsLocation
    ? 'Cek Lokasi Saya'
    : 'Dekati Lokasi';

  const [favoriteIds, setFavoriteIds] = useLocalStorage<string[]>(FAVORITES_STORAGE_KEY, []);
  const isFavorite = favoriteIds.includes(destination.id);
  const toggleFavorite = () =>
    setFavoriteIds((prev) =>
      prev.includes(destination.id)
        ? prev.filter((id) => id !== destination.id)
        : [...prev, destination.id]
    );

  const { lat, lng } = destination.coordinates;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const nearbySearchUrl = (keyword: string) =>
    `https://www.google.com/maps/search/${encodeURIComponent(`${keyword} dekat ${destination.name}`)}/@${lat},${lng},16z`;
  const QUICK_LINKS: Array<{ label: string; keyword: string }> = [
    { label: 'Tiket', keyword: 'tiket masuk' },
    { label: 'Penginapan', keyword: 'hotel' },
    { label: 'Makan', keyword: 'restoran' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onBackToExplore}
          className="pill-btn pill-btn-outline"
        >
          <InkArrowIcon direction="left" className="h-4 w-4" />
          <span>Kembali</span>
        </button>
        
        <button
          type="button"
          onClick={toggleFavorite}
          aria-pressed={isFavorite}
          className={`heart-btn ${isFavorite ? 'active' : ''}`}
          aria-label={isFavorite ? 'Hapus dari simpanan' : 'Simpan'}
        >
          <svg className="h-5 w-5" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* Header Image */}
      <div className="relative mb-6 h-48 overflow-hidden rounded-3xl sm:h-64">
        <DestinationVisual destination={destination} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#F4F1E6] to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-white">
              {destination.category}
            </span>
            <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs text-[#6B7280]">
              {destination.area}
            </span>
          </div>
          
          <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">
            {destination.name}
          </h1>
          
          <div className="mt-1 flex items-center gap-2 text-sm text-[#6B7280]">
            <span className="font-semibold text-accent">4.8</span>
            <span>•</span>
            <span>{collectedStamp ? 'Sudah dicap' : 'Belum dicap'}</span>
            <span>•</span>
            <span>Sejak {destination.yearEstablished}</span>
          </div>
        </div>
      </div>

      {destination.photoCredit && (
        <p className="-mt-4 mb-5 px-2 text-right text-[11px] text-[#9CA3AF]">
          Foto:{' '}
          <a
            href={destination.photoCredit.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent hover:underline"
          >
            {destination.photoCredit.author}
          </a>{' '}
          ·{' '}
          <a
            href={destination.photoCredit.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-accent hover:underline"
          >
            {destination.photoCredit.license}
          </a>{' '}
          · Wikimedia Commons
        </p>
      )}

            {/* Content Card */}
      <div className="card-soft p-5 sm:p-6">
        {/* Story */}
        <div className="mb-6">
          <h2 className="mb-2 font-bold text-[#14161C]">Kisah & Latar Sejarah</h2>
          <p className="text-sm leading-relaxed text-[#6B7280]">
            {destination.story}
          </p>
        </div>

        {/* Mini Map & Weather */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Mini Map */}
          <div className="card-smooth p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-[#14161C]">Lokasi</h3>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Buka Peta
              </a>
            </div>
            <div className="relative h-32 w-full overflow-hidden rounded-2xl bg-[#EDE3D1]">
              <div className="absolute inset-0 flex items-center justify-center text-[#6B7280]">
                <InkPinMarkerIcon className="h-8 w-8" />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#6B7280]">
              {destination.locationDescription}
            </p>
          </div>

          {/* Weather/Time */}
          <div className="card-smooth p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-[#14161C]">Cuaca</h3>
              <span className="text-xs font-semibold text-accent">Jakarta</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDF2F8] text-accent">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 3a9 9 0 00-9 9 7 7 0 005.293 6.707l.707.707A9 9 0 0021 12a9 9 0 00-9-9z" />
                </svg>
              </div>
              <div>
                <span className="block text-lg font-bold text-[#14161C]">32°C</span>
                <span className="text-xs text-[#6B7280]">Berawan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="-mx-2 mb-4 flex gap-2 overflow-x-auto px-2 pt-1 pb-3 scrollbar-hide">
          {QUICK_LINKS.map(({ label, keyword }) => (
            <a
              key={label}
              href={nearbySearchUrl(keyword)}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-outline whitespace-nowrap"
            >
              {label}
            </a>
          ))}
        </div>

        {/* Catatan perjalanan */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFFFFF] p-4 shadow-sm">
          <div>
            <div className="text-sm font-semibold text-[#14161C]">Catatan Perjalanan</div>
            <div className="text-xs text-[#6B7280]">
              {journalCount > 0
                ? `Kamu punya ${journalCount} catatan untuk tempat ini.`
                : 'Belum ada catatan untuk tempat ini.'}
            </div>
          </div>
          <button type="button" onClick={onWriteJournal} className="pill-btn pill-btn-outline">
            Tulis Catatan
          </button>
        </div>

        {/* Author */}
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-accent text-white flex items-center justify-center font-bold">
            P
          </div>
          <div>
            <div className="text-sm font-semibold text-[#14161C]">PasKal Team</div>
            <div className="text-xs text-[#6B7280]">Local Guide</div>
          </div>
          <div className="ml-auto flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5">
            <svg className="h-3.5 w-3.5 text-accent" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-xs font-semibold text-accent">4.8</span>
          </div>
        </div>

        {/* Stamp Button */}
        <div className="rounded-3xl bg-[#F9FAFB] p-4 text-center">
          <h3 className="mb-3 font-bold text-[#14161C]">
            {collectedStamp ? 'Sudah Dicap' : 'Cap di Sini'}
          </h3>
          
          {collectedStamp ? (
            <button
              type="button"
              onClick={onGoToPassport}
              className="w-full pill-btn pill-btn-primary py-4"
            >
              <InkPassportIcon className="h-4 w-4" />
              <span>Lihat di Paspor 3D</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={!mainButtonEnabled}
                onClick={handleMainButton}
                className={`w-full rounded-2xl py-4 transition-all ${
                  mainButtonEnabled
                    ? 'bg-accent text-white shadow-lg hover:bg-accent-dark hover:shadow-xl hover:shadow-accent/30 active:scale-[0.98]'
                    : 'bg-[#F3F4F6] text-[#9CA3AF] cursor-not-allowed'
                }`}
              >
                <InkStampSealIcon className="mx-auto h-5 w-5 mb-1" />
                <span className="font-bold text-lg tracking-wide uppercase">
                  {mainButtonLabel}
                </span>
              </button>
              
              {!canStamp && (
                <p className="mt-3 text-xs text-[#6B7280]">
                  {geoError
                    ? geoError
                    : userCoords && !withinRadius
                    ? 'Dekati lokasi dalam radius 100m untuk mengecap'
                    : 'Tekan tombol untuk verifikasi lokasi'}
                </p>
              )}

              {!canStamp && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
                  {userCoords && !isLocating && (
                    <button
                      type="button"
                      onClick={onRequestLocation}
                      className="text-accent hover:underline"
                    >
                      Perbarui lokasi
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleDemoMode(true)}
                    className="text-accent hover:underline"
                  >
                    Pakai Mode Demo
                  </button>
                </div>
              )}

              {canStamp && demoMode && !withinRadius && (
                <p className="mt-3 text-xs text-[#6B7280]">
                  Mode Demo aktif — cap bisa dilakukan langsung.{' '}
                  <button
                    type="button"
                    onClick={() => onToggleDemoMode(false)}
                    className="font-semibold text-accent hover:underline"
                  >
                    Matikan
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* GPS Status */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#6B7280]">
        <span className={withinRadius ? 'text-[#10B981]' : 'text-[#6B7280]'}>
          {withinRadius ? '✓ Anda berada dalam radius 100m' : '• Jarak: ' + (distanceMeters !== null ? formatDistanceIndonesian(distanceMeters) : '...')}
        </span>
      </div>
    </div>
  );
}
