import { CollectedStamp, Destination } from '../../types/paskal';

interface StampProgressStripProps {
  destinations: Destination[];
  stamps: CollectedStamp[];
  onSelectDestination?: (destinationId: string) => void;
  compact?: boolean;
}

const SLOT_ROTATIONS = [-2.2, 1.6, -1.1, 2.4, -1.8, 1.2, -2.5, 1.9, -1.3, 2.1];

export function StampProgressStrip({
  destinations,
  stamps,
  onSelectDestination,
  compact = false,
}: StampProgressStripProps) {
  const stampMap = new Map(stamps.map((s) => [s.destinationId, s]));

  return (
    <div aria-label={`Catatan cap destinasi: ${stamps.length} dari ${destinations.length}`}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold text-[#14161C] text-sm">Lembar Rekam Cap</h3>
        <span className="rounded-full bg-[#F07F1F]/10 px-2.5 py-1 text-xs font-semibold text-[#F07F1F]">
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
              } w-full flex-col items-center justify-center rounded-xl border p-1 transition-all ${
                collected
                  ? isBrick
                    ? 'border-[#F07F1F] bg-[#FDF2F8]'
                    : 'border-[#F07F1F] bg-[#FDF2F8]'
                  : 'border border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#F07F1F]/50 hover:shadow-sm'
              }`}
            >
              {collected ? (
                <div
                  style={{ transform: `rotate(${rot.toFixed(1)}deg)` }}
                  className={`flex h-9 w-9 flex-col items-center justify-center rounded-full border-[1.5px] text-center ${
                    isBrick
                      ? 'border-[#F07F1F] bg-[#FDF2F8] text-[#F07F1F]'
                      : 'border-[#F07F1F] bg-[#FDF2F8] text-[#F07F1F]'
                  }`}
                >
                  <span className="text-[7px] font-bold uppercase leading-none tracking-[0.04em]">
                    {shortWord.slice(0, 8)}
                  </span>
                  <span className="mt-0.5 text-[6px] uppercase tracking-wider font-semibold">
                    SAH
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-medium text-[#6B7280]">
                    {idx + 1}
                  </span>
                  <span className="mt-0.5 block h-px w-4 bg-[#E5E7EB]" />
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
              className="block w-full text-left focus-visible:outline-2 focus-visible:outline-[#F07F1F] focus-visible:ring-2 focus-visible:ring-[#F07F1F]/20 rounded-xl"
            >
              {boxContent}
            </button>
          );
        })}
      </div>
    </div>
  );
}
