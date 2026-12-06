import { CollectedStamp, Destination } from '../../types/paskal';

interface StampProgressStripProps {
  destinations: Destination[];
  stamps: CollectedStamp[];
  onSelectDestination?: (destinationId: string) => void;
  compact?: boolean;
}

const SLOT_ROTATIONS = [-2.2, 1.6, -1.1, 2.4, -1.8, 1.2, -2.5, 1.9, -1.3, 2.1];

/**
 * Physical 10-slot stamp collection record replacing generic numeric progress bars.
 * Visited slots show inked impressions; unvisited slots remain empty dotted frames.
 */
export function StampProgressStrip({
  destinations,
  stamps,
  onSelectDestination,
  compact = false,
}: StampProgressStripProps) {
  const stampMap = new Map(stamps.map((s) => [s.destinationId, s]));

  return (
    <div aria-label={`Catatan cap destinasi: ${stamps.length} dari ${destinations.length}`}>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#1E324F]">
          Lembar Rekam Cap
        </span>
        <span className="font-hand text-lg text-[#9E2A2B]">
          {stamps.length} dari {destinations.length} tercap
        </span>
      </div>

      <div className={`grid grid-cols-5 ${compact ? 'gap-1.5 sm:grid-cols-10' : 'gap-2 sm:grid-cols-10'}`}>
        {destinations.map((dest, idx) => {
          const collected = stampMap.get(dest.id);
          const rot = collected
            ? collected.rotationDeg * 0.45
            : SLOT_ROTATIONS[idx % SLOT_ROTATIONS.length];
          const isBrick = dest.stampConfig.color === 'red';
          const shortWord = dest.name
            .replace('Kawasan Kuliner ', '')
            .replace(' (Monumen Nasional)', '')
            .split(' ')
            .slice(0, 2)
            .join(' ');

          const boxContent = (
            <div
              className={`relative flex ${
                compact ? 'h-12' : 'h-14'
              } w-full flex-col items-center justify-center border p-1 transition-colors ${
                collected
                  ? isBrick
                    ? 'border-[#9E2A2B]/65 bg-[#F4ECDC]'
                    : 'border-[#1E324F]/65 bg-[#F4ECDC]'
                  : 'border-dashed border-[#1E324F]/30 bg-[#EAE0CC]/45 hover:border-[#1E324F]/60'
              }`}
            >
              {collected ? (
                <div
                  style={{ transform: `rotate(${rot.toFixed(1)}deg)` }}
                  className={`flex h-9 w-9 flex-col items-center justify-center rounded-full border-[1.5px] text-center ${
                    isBrick
                      ? 'border-[#9E2A2B] text-[#9E2A2B]'
                      : 'border-[#1E324F] text-[#1E324F]'
                  }`}
                >
                  <span className="text-[7px] font-bold uppercase leading-none tracking-[0.04em]">
                    {shortWord.slice(0, 8)}
                  </span>
                  <span className="mt-0.5 text-[6px] uppercase tracking-wider opacity-85">
                    SAH
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-medium text-[#1E324F]/55">
                    {idx + 1}
                  </span>
                  <span className="mt-0.5 block h-px w-4 bg-[#1E324F]/20" />
                </div>
              )}
            </div>
          );

          if (!onSelectDestination) {
            return (
              <div key={dest.id} title={`${dest.name}${collected ? ' (Sudah dicap)' : ' (Belum dicap)'}`}>
                {boxContent}
              </div>
            );
          }

          return (
            <button
              key={dest.id}
              type="button"
              onClick={() => onSelectDestination(dest.id)}
              title={`${dest.name}${collected ? ' — Sudah dicap' : ' — Belum dicap'}`}
              aria-label={`${dest.name}, ${collected ? 'sudah dicap' : 'belum dicap'}`}
              className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#9E2A2B]"
            >
              {boxContent}
            </button>
          );
        })}
      </div>
    </div>
  );
}
