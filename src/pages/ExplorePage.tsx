import { useMemo, useState } from 'react';
import { DESTINATION_CATEGORIES } from '../data/destinations';
import { CollectedStamp, Destination, DestinationCategory } from '../types/paskal';
import { GeolocationCoords, GeolocationStatus } from '../hooks/useGeolocation';
import { calculateDistanceMeters, formatDistanceIndonesian } from '../utils/calculateDistance';
import { ExploreMap } from '../components/Map/ExploreMap';
import { DestinationPreview } from '../components/Map/DestinationPreview';
import {
  InkArrowIcon,
  InkCheckNibIcon,
  InkCompassRoseIcon,
  InkCrosshairIcon,
  InkPinMarkerIcon,
} from '../components/InkIcons';

interface ExplorePageProps {
  destinations: Destination[];
  stamps: CollectedStamp[];
  userCoords: GeolocationCoords | null;
  geoStatus: GeolocationStatus;
  geoError: string | null;
  onRequestLocation: () => void;
  onSelectDestination: (destinationId: string) => void;
}

export function ExplorePage({
  destinations,
  stamps,
  userCoords,
  geoStatus,
  geoError,
  onRequestLocation,
  onSelectDestination,
}: ExplorePageProps) {
  const [activeCategory, setActiveCategory] = useState<'Semua' | DestinationCategory>('Semua');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panToUserSignal, setPanToUserSignal] = useState(0);

  const filteredDestinations = useMemo(() => {
    if (activeCategory === 'Semua') return destinations;
    return destinations.filter((d) => d.category === activeCategory);
  }, [destinations, activeCategory]);

  const stampMap = useMemo(() => new Map(stamps.map((s) => [s.destinationId, s])), [stamps]);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.id === selectedId) ?? null,
    [destinations, selectedId]
  );

  const getDistance = (dest: Destination) => {
    if (!userCoords) return null;
    return calculateDistanceMeters(
      userCoords.lat,
      userCoords.lng,
      dest.coordinates.lat,
      dest.coordinates.lng
    );
  };

  const handleLocateMe = () => {
    onRequestLocation();
    setPanToUserSignal((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pb-12">
      {/* Editorial Header & Archival Tab Strip */}
      <div className="flex flex-col gap-4 border-b border-[#1E324F]/25 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9E2A2B]">
            Peta Lipat Kota Jakarta
          </p>
          <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#0F1A2A] sm:text-3xl">
            Sepuluh Titik Singgah di Jakarta
          </h1>
          <p className="mt-1 font-hand text-lg text-[#1E324F]">
            pilih penanda pada peta atau langsung buka lembar destinasinya
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
             aria-label="Filter kategori destinasi"
             className="flex flex-wrap items-center border-b border-[#1E324F]/25"
           >
             {DESTINATION_CATEGORIES.map((category) => {
               const active = activeCategory === category;
               return (
                 <button
                   key={category}
                   type="button"
                   onClick={() => {
                     setActiveCategory(category);
                     if (
                       selectedDestination &&
                       category !== 'Semua' &&
                       selectedDestination.category !== category
                     ) {
                       setSelectedId(null);
                     }
                   }}
                   className={`min-h-[42px] border-b-2 px-3 py-1.5 text-xs tracking-[0.04em] transition-all whitespace-nowrap ${
                     active
                       ? 'border-[#9E2A2B] font-semibold text-[#9E2A2B] animate-[shadowFloat_2.5s_ease-in-out_infinite]'
                       : 'border-transparent text-[#1E324F] hover:text-[#0F1A2A] hover:animate-[shadowFloat_2s_ease-in-out_infinite] hover:animate-none'
                   }`}
                 >
                   {category}
                 </button>
               );
             })}
           </div>

          <button
            type="button"
            onClick={handleLocateMe}
            className="relative inline-flex min-h-[44px] items-center gap-1.5 border border-[#1E324F]/45 bg-[#F4ECDC] px-3.5 py-2 text-xs font-medium text-[#0F1A2A] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] whitespace-nowrap overflow-hidden animate-[shadowFloat_2.5s_ease-in-out_infinite]"
          >
            <span className="absolute inset-0 -translate-x-full animate-[shimmerFlow_2s_linear_infinite] bg-gradient-to-r from-transparent via-[#9E2A2B]/10 to-transparent" />
            <InkCrosshairIcon className="h-4 w-4 text-[#9E2A2B]" />
            <span className="relative z-10">{geoStatus === 'loading' ? 'Mencari Lokasi...' : 'Lokasi Saya'}</span>
          </button>
        </div>
      </div>

      {geoError && (
        <div
          role="status"
          className="mt-3 border-l-2 border-[#9E2A2B] bg-[#EAE0CC] px-4 py-2.5 text-xs text-[#7A1F20]"
        >
          {geoError}
        </div>
      )}

      {/* Map + Editorial Index Ledger */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Fold-Out Map Frame */}
        <div className="relative h-[420px] overflow-hidden border border-[#1E324F]/35 bg-[#EAE0CC] sm:h-[490px] lg:col-span-8 lg:h-[580px]">
          <ExploreMap
            destinations={filteredDestinations}
            stamps={stamps}
            selectedDestinationId={selectedId}
            userCoords={userCoords}
            panToUserSignal={panToUserSignal}
            onSelectDestination={setSelectedId}
          />

          {/* Compact Paper Legend */}
          <div className="pointer-events-none absolute top-3 left-3 z-[400] flex items-center gap-3 border border-[#1E324F]/35 bg-[#F4ECDC]/95 px-3 py-1.5 text-[11px] text-[#0F1A2A]">
            <InkCompassRoseIcon className="h-3.5 w-3.5 text-[#1E324F]" />
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#9E2A2B]" />
              Sudah Dicap
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-[#1E324F] bg-[#F4ECDC]" />
              Belum Dicap
            </span>
          </div>

          {/* Selected Ticket Preview */}
          {selectedDestination && (
            <div className="absolute right-3 bottom-3 left-3 z-[400]">
              <DestinationPreview
                destination={selectedDestination}
                stamp={stampMap.get(selectedDestination.id)}
                distanceMeters={getDistance(selectedDestination)}
                onSelectDetail={onSelectDestination}
                onClose={() => setSelectedId(null)}
              />
            </div>
          )}
        </div>

        {/* Archival Destination Index Sheet */}
        <aside className="paper-sheet-aged flex flex-col border border-[#1E324F]/30 lg:col-span-4 lg:h-[580px]">
          <div className="flex items-baseline justify-between border-b border-[#1E324F]/25 px-4 py-3">
            <h2 className="font-editorial text-lg font-semibold text-[#0F1A2A]">
              Indeks Lokasi
            </h2>
            <span className="font-hand text-base text-[#9E2A2B]">
              {filteredDestinations.length} tempat
            </span>
          </div>

          <div className="flex-1 divide-y divide-[#1E324F]/15 overflow-y-auto">
            {filteredDestinations.map((dest) => {
              const collected = stampMap.get(dest.id);
              const isSelected = dest.id === selectedId;
              const dist = getDistance(dest);

              return (
                <div
                  key={dest.id}
                  className={`px-4 py-3 transition-colors ${
                    isSelected ? 'bg-[#F4ECDC]' : 'hover:bg-[#F4ECDC]/65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedId(dest.id)}
                      className="flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[#1E324F]">
                        <span className="text-[#9E2A2B]">{dest.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Hal. {dest.pageNumber ?? 2}</span>
                        {dist !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatDistanceIndonesian(dist)}</span>
                          </>
                        )}
                      </div>
                      <p className="mt-0.5 font-editorial text-base font-semibold text-[#0F1A2A]">
                        {dest.name}
                      </p>
                      {dest.marginNote && (
                        <p className="mt-0.5 font-hand text-sm leading-tight text-[#1E324F]/85">
                          {dest.marginNote}
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectDestination(dest.id)}
                      aria-label={`Buka detail ${dest.name}`}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1 border-b border-[#1E324F]/40 px-1.5 py-1 text-xs font-medium text-[#0F1A2A] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B]"
                    >
                      {collected ? (
                        <InkCheckNibIcon className="h-3.5 w-3.5 text-[#9E2A2B]" />
                      ) : (
                        <InkPinMarkerIcon className="h-3.5 w-3.5 text-[#1E324F]" />
                      )}
                      <span>Buka</span>
                      <InkArrowIcon className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
