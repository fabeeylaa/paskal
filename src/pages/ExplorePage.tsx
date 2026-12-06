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
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-12">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">Peta Jakarta</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Temukan tempat-tempat menarik di Jakarta</p>
      </div>

      {/* Category Chips */}
      <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide">
        <div className="flex gap-2">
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

      {/* Error State */}
      {geoError && (
        <div
          role="status"
          className="mb-4 rounded-full bg-[#FDF2F8] px-4 py-2.5 text-xs font-medium text-[#BE123C]"
        >
          {geoError}
        </div>
      )}

      {/* Map + Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map Container */}
        <div className="relative h-[420px] overflow-hidden rounded-3xl border border-[#E5E7EB] bg-[#E3EFEF] sm:h-[490px] lg:col-span-8 lg:h-[580px]">
          <ExploreMap
            destinations={filteredDestinations}
            stamps={stamps}
            selectedDestinationId={selectedId}
            userCoords={userCoords}
            panToUserSignal={panToUserSignal}
            onSelectDestination={setSelectedId}
          />

          {/* Location Button */}
          <div className="pointer-events-none absolute bottom-4 right-4 z-[400]">
            <button
              type="button"
              onClick={handleLocateMe}
              className="pill-btn pill-btn-primary shadow-lg hover:scale-105 transition-transform"
            >
              <InkCrosshairIcon className="h-4 w-4" />
              <span>{geoStatus === 'loading' ? 'Mencari...' : 'Lokasi Saya'}</span>
            </button>
          </div>

          {/* Map Legend */}
          <div className="pointer-events-none absolute top-4 left-4 z-[400] flex items-center gap-2 rounded-full bg-[#FFFFFF]/95 px-3 py-1.5 text-xs shadow-sm">
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-[#F07F1F]" />
              <span>Sudah Dicap</span>
            </div>
            <div className="h-px w-px bg-[#E5E7EB]" />
            <div className="flex items-center gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full border border-2 border-[#6B7280] bg-white" />
              <span>Belum Dicap</span>
            </div>
          </div>

          {/* Selected Destination Preview */}
          {selectedDestination && (
            <div className="absolute bottom-4 right-4 left-4 z-[400]">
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

        {/* Sidebar */}
        <aside className="card-smooth flex flex-col border border-[#E5E7EB] lg:col-span-4 lg:h-[580px]">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] p-4">
            <h2 className="font-bold text-[#14161C]">Indeks Lokasi</h2>
            <span className="rounded-full bg-[#F07F1F]/10 px-2.5 py-0.5 text-xs font-semibold text-[#F07F1F]">
              {filteredDestinations.length} tempat
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {filteredDestinations.map((dest) => {
              const collected = stampMap.get(dest.id);
              const isSelected = dest.id === selectedId;
              const dist = getDistance(dest);

              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setSelectedId(dest.id)}
                  className={`w-full rounded-2xl p-3 text-left transition-all ${
                    isSelected ? 'bg-[#FDF2F8] ring-2 ring-[#F07F1F]/30' : 'hover:bg-[#F9FAFB]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="mb-1 flex items-center gap-2 text-xs">
                        <span className="rounded-full bg-[#F07F1F]/10 px-1.5 py-0.5 font-semibold text-[#F07F1F]">
                          {dest.category}
                        </span>
                        {dist !== null && (
                          <span className="text-[#6B7280]">
                            {formatDistanceIndonesian(dist)}
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-[#14161C] truncate">{dest.name}</h3>
                      <p className="text-xs text-[#6B7280] truncate">{dest.area}</p>
                      {dest.marginNote && (
                        <p className="mt-1 font-medium text-[#F07F1F] text-xs">
                          {dest.marginNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-center gap-1.5">
                      {collected ? (
                        <div className="rounded-full bg-[#F07F1F] p-1.5 text-white">
                          <InkCheckNibIcon className="h-3.5 w-3.5" />
                        </div>
                      ) : (
                        <div className="rounded-full bg-[#E5E7EB] p-1.5 text-[#6B7280]">
                          <InkPinMarkerIcon className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <span className="text-xs font-semibold text-[#F07F1F]">
                        {collected ? 'Lihat' : 'Cap'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
