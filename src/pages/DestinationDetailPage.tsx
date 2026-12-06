import { CollectedStamp, Destination } from '../types/paskal';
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
          className="heart-btn"
          aria-label="Simpan"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <span className="rounded-full bg-[#F07F1F] px-2.5 py-0.5 text-xs font-semibold text-white">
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
            <span className="font-semibold text-[#F07F1F]">4.8</span>
            <span>•</span>
            <span>{stamps.length} cap</span>
            <span>•</span>
            <span>Sejak {destination.yearEstablished}</span>
          </div>
        </div>
      </div>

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
              <button className="text-xs font-semibold text-[#F07F1F]">Buka Peta</button>
            </div>
            <div className="relative h-32 w-full overflow-hidden rounded-2xl bg-[#E3EFEF]">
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
              <span className="text-xs font-semibold text-[#F07F1F]">Jakarta</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDF2F8] text-[#F07F1F]">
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
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {['Tiket', 'Penginapan', 'Makan'].map((item) => (
            <button
              key={item}
              type="button"
              className="pill-btn pill-btn-outline whitespace-nowrap"
            >
              {item}
            </button>
          ))}
        </div>

        {/* Author */}
        <div className="mb-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-[#F07F1F] text-white flex items-center justify-center font-bold">
            P
          </div>
          <div>
            <div className="text-sm font-semibold text-[#14161C]">PasKal Team</div>
            <div className="text-xs text-[#6B7280]">Local Guide</div>
          </div>
          <div className="ml-auto flex items-center gap-1 rounded-full bg-[#F07F1F]/10 px-2 py-0.5">
            <svg className="h-3.5 w-3.5 text-[#F07F1F]" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-xs font-semibold text-[#F07F1F]">4.8</span>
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
                disabled={!canStamp}
                onClick={() => onStampHere(destination.id)}
                className={`w-full rounded-2xl py-4 transition-all ${
                  canStamp
                    ? 'bg-[#F07F1F] text-white shadow-lg hover:bg-[#D96B15] hover:shadow-xl hover:shadow-[#F07F1F]/30 active:scale-[0.98]'
                    : 'bg-[#F3F4F6] text-[#9CA3AF] cursor-not-allowed'
                }`}
              >
                <InkStampSealIcon className="mx-auto h-5 w-5 mb-1" />
                <span className="font-bold text-lg tracking-wide uppercase">
                  {canStamp ? 'Cap Sekarang' : 'Dekati Lokasi'}
                </span>
              </button>
              
              {!canStamp && (
                <p className="mt-3 text-xs text-[#6B7280]">
                  {withinRadius === false 
                    ? 'Dekati lokasi dalam radius 100m untuk mengecap'
                    : demoMode
                    ? 'Mode Demo aktif — cap bisa dilakukan langsung'
                    : 'Tekan tombol untuk verifikasi lokasi'}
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
