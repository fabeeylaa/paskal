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
      className="ticket-stub paper-sheet sm:-rotate-[0.4deg]"
    >
      <div className="flex flex-col sm:flex-row">
        <div className="relative h-32 w-full shrink-0 overflow-hidden border-b border-[#1E324F]/25 bg-[#EAE0CC] sm:h-auto sm:w-44 sm:border-r sm:border-b-0">
          <DestinationVisual destination={destination} />
          <span className="absolute bottom-2 left-2 bg-[#F4ECDC]/92 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#0F1A2A]">
            Hal. {destination.pageNumber ?? 2}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[#1E324F]">
                  <span className="font-semibold text-[#9E2A2B]">{destination.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{destination.area}</span>
                  <span aria-hidden="true">·</span>
                  <span>Sejak {destination.yearEstablished}</span>
                </div>
                <h3 className="mt-1 font-editorial text-lg font-semibold text-[#0F1A2A]">
                  {destination.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pratinjau destinasi"
                className="flex h-10 w-10 shrink-0 items-center justify-center text-[#1E324F] transition-colors hover:text-[#9E2A2B]"
              >
                <InkCloseMarkIcon className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#1E324F]">
              {destination.shortSubtitle}
            </p>
            {destination.marginNote && (
              <p className="mt-1 font-hand text-base leading-snug text-[#9E2A2B]">
                “{destination.marginNote}”
              </p>
            )}
          </div>

          <div className="ticket-perforated-edge mt-3 flex flex-wrap items-center justify-between gap-3 pt-2.5">
            <div className="flex items-center gap-3 text-xs">
              {stamp ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#9E2A2B]">
                  <InkCheckNibIcon className="h-3.5 w-3.5" />
                  Sudah Dicap
                </span>
              ) : (
                <span className="text-[#1E324F]">Belum dicap</span>
              )}

              {distanceMeters !== null && (
                <span className="inline-flex items-center gap-1 text-[#0F1A2A] tabular-nums">
                  <InkPinMarkerIcon className="h-3.5 w-3.5 text-[#9E2A2B]" />
                  {formatDistanceIndonesian(distanceMeters)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectDetail(destination.id)}
              className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#0F1A2A] bg-[#0F1A2A] px-3.5 py-2 text-xs font-medium tracking-[0.04em] text-[#F4ECDC] transition-colors hover:border-[#9E2A2B] hover:bg-[#9E2A2B] whitespace-nowrap animate-[shadowFloat_2.5s_ease-in-out_infinite]"
            >
              <span>Buka Lembar</span>
              <InkArrowIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
