import { CollectedStamp, Destination, JournalEntry } from '../types/paskal';
import { formatIndonesianDateTime } from '../utils/stampHelpers';
import { PassportStamp } from '../components/Passport/PassportStamp';
import { StampProgressStrip } from '../components/Paper/StampProgressStrip';
import { InkArrowIcon, InkCompassRoseIcon, InkJournalNibIcon } from '../components/InkIcons';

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
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Masthead & 10-Slot Stamp Strip */}
      <div className="border-b border-[#1E324F]/25 pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E2A2B]">
          Arsip Catatan Perjalanan
        </p>
        <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="font-editorial text-2xl font-semibold text-[#0F1A2A] sm:text-3xl">
            Catatan Perjalanan Jakarta
          </h1>
          <p className="font-hand text-xl text-[#9E2A2B]">
            {stamps.length} dari {destinations.length} tempat disinggahi
          </p>
        </div>

        <div className="mt-5">
          <StampProgressStrip
            destinations={destinations}
            stamps={stamps}
            onSelectDestination={onSelectDestination}
          />
        </div>
      </div>

      {/* Empty State: Open Blank Notebook Sheet */}
      {journal.length === 0 ? (
        <div className="paper-sheet-aged paper-ruled mt-8 border border-[#1E324F]/30 px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-[#9E2A2B]/65 bg-[#F4ECDC] text-[#9E2A2B]">
            <InkJournalNibIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#0F1A2A]">
            Lembar Catatan Masih Kosong
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#1E324F]">
            Setiap destinasi yang Anda datangi dan cap akan tercatat rapi di buku catatan ini
            lengkap dengan tanggal, waktu, dan potongan ceritanya.
          </p>
          <button
            type="button"
            onClick={onGoToExplore}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 border border-[#9E2A2B] bg-[#9E2A2B] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#F4ECDC] transition-colors hover:bg-[#7A1F20]"
          >
            <InkCompassRoseIcon className="h-4 w-4" />
            <span>Buka Peta Kota</span>
          </button>
        </div>
      ) : (
        /* Scrapbook Timeline Entries */
        <ol className="mt-7 space-y-5">
          {journal.map((entry, idx) => {
            const dest = destMap.get(entry.destinationId);
            const stamp = stampMap.get(entry.destinationId);
            if (!dest) return null;
            const tiltClass = idx % 2 === 0 ? 'sm:-rotate-[0.35deg]' : 'sm:rotate-[0.45deg]';

            return (
              <li
                key={entry.id}
                className={`paper-sheet paper-ruled flex flex-col gap-5 border border-[#1E324F]/30 p-5 sm:flex-row sm:items-center sm:justify-between ${tiltClass}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#1E324F]">
                    <span className="font-hand text-lg font-medium text-[#9E2A2B]">
                      Catatan No. {String(journal.length - idx).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Hal. {dest.pageNumber ?? 2}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatIndonesianDateTime(entry.visitedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.verifiedViaDemo ? 'Mode Demo' : 'Verifikasi GPS'}</span>
                  </div>

                  <h2 className="mt-1 font-editorial text-xl font-semibold text-[#0F1A2A]">
                    {dest.name}
                  </h2>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#1E324F]">
                    {dest.shortSubtitle} {dest.locationDescription}
                  </p>
                  {dest.marginNote && (
                    <p className="mt-1.5 font-hand text-base text-[#9E2A2B]">
                      “{dest.marginNote}”
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectDestination(dest.id)}
                    className="mt-3 inline-flex items-center gap-1.5 border-b border-[#9E2A2B] pb-0.5 text-xs font-semibold text-[#9E2A2B] hover:text-[#7A1F20]"
                  >
                    <span>Buka Lembar Destinasi</span>
                    <InkArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex shrink-0 items-center justify-center border border-dashed border-[#1E324F]/30 bg-[#F4ECDC] p-2 sm:rotate-[2deg]">
                  <PassportStamp destination={dest} collected={stamp} size={110} />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
