import { CollectedStamp, Destination, JournalEntry } from '../types/paskal';
import { formatIndonesianDateTime } from '../utils/stampHelpers';
import { PassportStamp } from '../components/Passport/PassportStamp';
import { StampProgressStrip } from '../components/Paper/StampProgressStrip';
import { InkArrowIcon, InkCompassRoseIcon } from '../components/InkIcons';

interface JournalPageProps {
  destinations: Destination[];
  stamps: CollectedStamp[];
  journal: JournalEntry[];
  onGoToExplore: () => void;
  onSelectDestination: (destinationId: string) => void;
}

export function JournalPage({
  destinations,
  stamps,
  journal,
  onGoToExplore,
  onSelectDestination,
}: JournalPageProps) {
  const destMap = new Map(destinations.map((d) => [d.id, d]));
  const stampMap = new Map(stamps.map((s) => [s.destinationId, s]));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">Catatan Perjalanan</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          {stamps.length} dari {destinations.length} tempat disinggahi
        </p>
      </div>

      {/* Progress Strip */}
      <div className="mb-6">
        <StampProgressStrip
          destinations={destinations}
          stamps={stamps}
          onSelectDestination={onSelectDestination}
        />
      </div>

      {/* Empty State */}
      {journal.length === 0 ? (
        <div className="card-soft p-8 text-center border border-[#E5E7EB]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F07F1F]/10 text-[#F07F1F] mb-4">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </div>
          <h2 className="font-bold text-[#14161C] text-xl mb-2">Catatan Masih Kosong</h2>
          <p className="text-sm text-[#6B7280] max-w-md mx-auto mb-6">
            Setiap destinasi yang Anda datangi akan muncul di sini dengan catatan, tanggal, dan cerita perjalanan Anda.
          </p>
          <button
            type="button"
            onClick={onGoToExplore}
            className="pill-btn pill-btn-primary"
          >
            <InkCompassRoseIcon className="h-4 w-4" />
            <span>Buka Peta</span>
          </button>
        </div>
      ) : (
        /* Journal Entries */
        <div className="space-y-4">
          {journal.map((entry, idx) => {
            const dest = destMap.get(entry.destinationId);
            const stamp = stampMap.get(entry.destinationId);
            if (!dest) return null;

            return (
              <div
                key={entry.id}
                className="card-smooth overflow-hidden border border-[#E5E7EB]"
              >
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2 text-xs text-[#6B7280]">
                    <span className="font-semibold text-[#F07F1F]">
                      Catatan No. {String(journal.length - idx).padStart(2, '0')}
                    </span>
                    <span>•</span>
                    <span>Hal. {dest.pageNumber ?? 2}</span>
                    <span>•</span>
                    <span>{formatIndonesianDateTime(entry.visitedAt)}</span>
                    <span>•</span>
                    <span>{entry.verifiedViaDemo ? 'Mode Demo' : 'GPS'}</span>
                  </div>

                  <h2 className="font-bold text-[#14161C] text-xl mb-2">{dest.name}</h2>
                  <p className="text-sm text-[#6B7280] mb-3">{dest.shortSubtitle}</p>
                  {dest.marginNote && (
                    <p className="font-medium text-[#F07F1F] text-sm mb-3">"{dest.marginNote}"</p>
                  )}

                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onSelectDestination(dest.id)}
                      className="pill-btn pill-btn-outline"
                    >
                      <span>Lihat Detail</span>
                      <InkArrowIcon className="h-3.5 w-3.5" />
                    </button>

                    <div className="h-16 w-16">
                      <PassportStamp destination={dest} collected={stamp} size={64} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
