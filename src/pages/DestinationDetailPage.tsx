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
      <button
        type="button"
        onClick={onBackToExplore}
        className="inline-flex min-h-[40px] items-center gap-1.5 border-b border-transparent text-xs font-medium text-[#1E324F] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B]"
      >
        <InkArrowIcon direction="left" className="h-4 w-4" />
        <span>Kembali ke Peta Kota</span>
      </button>

      {/* Open Two-Page Dossier */}
      <div className="paper-sheet passport-spread-spine mt-4 border border-[#1E324F]/30">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Page: Mounted Photograph, Story & Margin Note */}
          <article className="passport-spine-lg-left border-b border-[#1E324F]/20 p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="flex items-baseline justify-between border-b border-[#1E324F]/25 pb-2 text-[10px] uppercase tracking-[0.16em] text-[#1E324F]">
              <span className="font-semibold text-[#9E2A2B]">
                {destination.category} · {destination.area}
              </span>
              <span>
                Sejak {destination.yearEstablished} · Hal. {destination.pageNumber ?? 2}
              </span>
            </div>

            {/* Slightly tilted mounted photograph */}
            <figure className="mt-5 border border-[#1E324F]/30 bg-[#EAE0CC] p-2 sm:-rotate-[0.6deg]">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <DestinationVisual destination={destination} />
              </div>
              <figcaption className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-[#1E324F]">
                <span>Arsip {destination.name}</span>
                {destination.marginNote && (
                  <span className="font-hand text-base text-[#9E2A2B]">
                    {destination.marginNote}
                  </span>
                )}
              </figcaption>
            </figure>

            <h1 className="mt-6 font-editorial text-3xl font-semibold text-[#0F1A2A] sm:text-4xl">
              {destination.name}
            </h1>
            <p className="mt-2 text-base italic leading-relaxed text-[#1E324F]">
              {destination.shortSubtitle}
            </p>

            <div className="mt-5 border-t border-[#1E324F]/20 pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E2A2B]">
                Kisah & Latar Sejarah
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-[#0F1A2A] first-letter:float-left first-letter:mr-2.5 first-letter:font-editorial first-letter:text-4xl first-letter:font-semibold first-letter:text-[#9E2A2B]">
                {destination.story}
              </p>
            </div>

            <div className="mt-6 border-t border-dotted border-[#1E324F]/40 pt-4">
              <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F1A2A]">
                <InkPinMarkerIcon className="h-4 w-4 text-[#9E2A2B]" />
                <span>Lokasi Geografis</span>
              </h3>
              <p className="mt-1.5 text-sm text-[#1E324F]">{destination.locationDescription}</p>
              <p className="mt-1 text-xs text-[#1E324F]/85 tabular-nums">
                Koordinat: {destination.coordinates.lat.toFixed(4)},{' '}
                {destination.coordinates.lng.toFixed(4)}
              </p>
            </div>
          </article>

          {/* Right Page: Stamp Target, GPS Check & Rubber-Stamp CTA */}
          <aside className="passport-spine-lg-right p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-baseline justify-between border-b border-[#1E324F]/25 pb-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#1E324F]">
                  Ruang Cap Paspor
                </p>
                <p className="font-editorial text-lg font-semibold text-[#0F1A2A]">
                  {destination.stampConfig.emblem}
                </p>
              </div>
              {collectedStamp ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E2A2B]">
                  <InkCheckNibIcon className="h-4 w-4" />
                  Sudah Dicap
                </span>
              ) : (
                <span className="font-hand text-base text-[#1E324F]">belum tercap</span>
              )}
            </div>

            {/* Perforated / Dotted Stamp Landing Zone */}
            <div className="mt-4 flex flex-col items-center justify-center border border-dashed border-[#1E324F]/35 bg-[#EAE0CC]/45 py-5">
              <PassportStamp destination={destination} collected={collectedStamp} size={168} />
              {collectedStamp && (
                <p className="mt-2 px-4 text-center font-hand text-lg text-[#9E2A2B]">
                  dicap pada {formatIndonesianDateTime(collectedStamp.collectedAt)}
                  {collectedStamp.verifiedViaDemo ? ' · mode demo' : ' · GPS sah'}
                </p>
              )}
            </div>

            {/* GPS Verification Section */}
            <div className="mt-6 border-t border-[#1E324F]/20 pt-5">
              <h2 className="font-editorial text-xl font-semibold text-[#0F1A2A]">
                Verifikasi Kehadiran
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#1E324F]">
                Tombol cap aktif bila posisi Anda berada dalam radius{' '}
                <strong className="text-[#0F1A2A]">100 meter</strong> dari titik tujuan.
              </p>

              <div className="mt-4 border-b border-dotted border-[#1E324F]/40 pb-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F1A2A]">
                    <InkCrosshairIcon className="h-4 w-4 text-[#9E2A2B]" />
                    <span>Jarak Lokasi Anda</span>
                  </span>
                  <button
                    type="button"
                    onClick={onRequestLocation}
                    className="border-b border-[#9E2A2B] text-xs font-semibold text-[#9E2A2B] hover:text-[#7A1F20]"
                  >
                    {geoStatus === 'loading' ? 'Memeriksa...' : 'Perbarui GPS'}
                  </button>
                </div>

                <div className="mt-2">
                  {distanceMeters !== null ? (
                    <div>
                      <p className="text-lg font-semibold text-[#0F1A2A] tabular-nums">
                        {formatDistanceIndonesian(distanceMeters)}
                      </p>
                      {withinRadius ? (
                        <p className="mt-0.5 text-xs font-semibold text-[#1E324F]">
                          Anda berada dalam radius 100 meter. Siap mengecap.
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-[#9E2A2B]">
                          Di luar jangkauan 100 meter dari destinasi ini.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[#1E324F]">
                      {geoStatus === 'loading'
                        ? 'Mengambil koordinat GPS Anda...'
                        : geoError ||
                          'Tekan "Perbarui GPS" untuk memeriksa jarak Anda ke lokasi ini.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Mode Demo Switch */}
              <div className="mt-4 border-b border-dotted border-[#1E324F]/40 pb-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <label
                      htmlFor="demo-mode-detail-toggle"
                      className="block text-sm font-semibold text-[#0F1A2A]"
                    >
                      Mode Demo
                    </label>
                    <p className="text-xs text-[#1E324F]">
                      Lewati pemeriksaan radius GPS 100 m untuk pengujian
                    </p>
                  </div>
                  <button
                    id="demo-mode-detail-toggle"
                    type="button"
                    role="switch"
                    aria-checked={demoMode}
                    onClick={() => onToggleDemoMode(!demoMode)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                      demoMode
                        ? 'border-[#9E2A2B] bg-[#9E2A2B]'
                        : 'border-[#1E324F]/40 bg-[#EAE0CC]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-[#F4ECDC] transition-transform ${
                        demoMode ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {demoMode && (
                  <p className="mt-2 font-hand text-base text-[#9E2A2B]">
                    Mode Demo aktif — pengecapan dapat dilakukan langsung dari sini.
                  </p>
                )}
              </div>

              {/* Signature Rubber-Stamp Control */}
              <div className="mt-6 flex flex-col items-start gap-2.5">
                {collectedStamp ? (
                  <button
                    type="button"
                    onClick={onGoToPassport}
                    className="inline-flex min-h-[48px] items-center gap-2 border border-[#0F1A2A] bg-[#0F1A2A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#F4ECDC] transition-colors hover:border-[#9E2A2B] hover:bg-[#9E2A2B]"
                  >
                    <InkPassportIcon className="h-4 w-4" />
                    <span>Sudah Dicap · Lihat di Paspor 3D</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canStamp}
                    onClick={() => onStampHere(destination.id)}
                    className="inline-flex min-h-[48px] items-center gap-2.5 border-2 border-[#9E2A2B] bg-[#9E2A2B] px-6 py-2.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#F4ECDC] shadow-[3px_3px_0_#7A1F20] transition-colors hover:bg-[#7A1F20] disabled:cursor-not-allowed disabled:border-[#1E324F]/30 disabled:bg-[#EAE0CC] disabled:text-[#1E324F]/60 disabled:shadow-none"
                  >
                    <InkStampSealIcon className="h-4 w-4" />
                    <span>Cap di Sini</span>
                  </button>
                )}

                {!collectedStamp && !canStamp && (
                  <p className="text-xs text-[#1E324F]">
                    Dekati lokasi dalam radius 100 m atau aktifkan Mode Demo untuk mengecap.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
