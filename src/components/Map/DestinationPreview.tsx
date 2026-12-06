import { CollectedStamp, Destination } from '../../types/paskal';
import { formatDistanceIndonesian } from '../../utils/calculateDistance';
import { DestinationVisual } from '../DestinationVisual';
import { InkArrowIcon, InkCheckNibIcon, InkCloseMarkIcon, InkPinMarkerIcon } from '../InkIcons';

interface DestinationPreviewProps {
  destination: Destination;
  stamp?: CollectedStamp;
  distanceMeters: number | null;
  onSelectDetail: (destinationId: string) => void;
  onClose: () => void;
}

export function DestinationPreview({
  destination,
  stamp,
  distanceMeters,
  onSelectDetail,
  onClose,
}: DestinationPreviewProps) {
  return (
    <div
      role="region"
      aria-label={`Pratinjau ${destination.name}`}
      className="card-smooth p-3 sm:-rotate-[0.4deg]"
    >
      <div className="flex flex-col sm:flex-row">
        <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F9FAFB] sm:h-auto sm:w-32 sm:border-r sm:border-b-0">
          <DestinationVisual destination={destination} />
          <span className="absolute bottom-2 left-2 rounded-full bg-[#FFFFFF]/95 px-2 py-0.5 text-[10px] font-semibold text-[#6B7280]">
            Hal. {destination.pageNumber ?? 2}
          </span>
          
          {/* Collected Stamp Overlay */}
          {stamp && (
            <div className="absolute -bottom-2 -right-2 h-14 w-14 rotate-12">
              <img
                src={`data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTYiIGhlaWdodD0iNTYiIHZpZXdCb3g9IjAgMCA1NiA1NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyOCIgY3k9IjI4IiByPSIyMCIgZmlsbD0iI0YwN0YxRiIgZmlsbC1vcGFjaXR5PSIwLjEiLz48Y2lyY2xlIGN4PSIyOCIgY3k9IjI4IiByPSIxNCIgZmlsbD0iI0YwN0YxRiIgZmlsbC1vcGFjaXR5PSIwLjIiLz48Y2lyY2xlIGN4PSIyOCIgY3k9IjI4IiByPSI4IiBmaWxsPSIjRjA3RjFGIi8+PC9zdmc+`}
                alt="stamp"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#6B7280]">
                  <span className="font-semibold text-[#F07F1F]">{destination.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{destination.area}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sejak {destination.yearEstablished}</span>
                </div>
                <h3 className="mt-1 font-bold text-[#14161C]">{destination.name}</h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pratinjau destinasi"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E5E7EB] text-[#6B7280] hover:bg-[#F07F1F] hover:text-white transition-colors"
              >
                <InkCloseMarkIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-1.5 text-xs text-[#6B7280] line-clamp-2">{destination.shortSubtitle}</p>
            {destination.marginNote && (
              <p className="mt-1 font-medium text-[#F07F1F] text-sm">“{destination.marginNote}”</p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-2.5">
            <div className="flex items-center gap-2 text-xs">
              {stamp ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F07F1F] px-2 py-0.5 font-semibold text-white">
                  <InkCheckNibIcon className="h-3 w-3" />
                  Sudah Dicap
                </span>
              ) : (
                <span className="text-[#6B7280]">Belum dicap</span>
              )}

              {distanceMeters !== null && (
                <span className="inline-flex items-center gap-1 text-[#6B7280]">
                  <InkPinMarkerIcon className="h-3 w-3 text-[#F07F1F]" />
                  {formatDistanceIndonesian(distanceMeters)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectDetail(destination.id)}
              className="pill-btn pill-btn-outline whitespace-nowrap"
            >
              <span>Lihat</span>
              <InkArrowIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
