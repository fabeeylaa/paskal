import { useState } from 'react';
import { Achievement, CollectedStamp, Destination, UserProfile } from '../types/paskal';
import { PASSPORT_TOTAL_SPREADS, formatIndonesianDate } from '../utils/stampHelpers';
import { PassportScene } from '../components/Passport/PassportScene';
import { PassportStamp } from '../components/Passport/PassportStamp';
import { DestinationVisual } from '../components/DestinationVisual';
import { StampProgressStrip } from '../components/Paper/StampProgressStrip';
import { useBrandFontReady } from '../hooks/useBrandFontReady';
import {
  InkArrowIcon,
  InkCheckNibIcon,
  InkChevronIcon,
  InkCompassRoseIcon,
  InkPassportIcon,
  InkPinMarkerIcon,
} from '../components/InkIcons';

interface HomePageProps {
  profile: UserProfile;
  destinations: Destination[];
  stamps: CollectedStamp[];
  achievements: Achievement[];
  unlockedAchievementIds: string[];
  reduceMotion: boolean;
  onGoToExplore: () => void;
  onSelectDestination: (destinationId: string) => void;
}

const SPREAD_LABELS = [
  'Halaman 1–2 · Identitas & Batavia',
  'Halaman 3–4 · Pasar & Pecinan',
  'Halaman 5–6 · Kota & Budaya',
];

export function HomePage({
  profile,
  destinations,
  stamps,
  achievements,
  unlockedAchievementIds,
  reduceMotion,
  onGoToExplore,
  onSelectDestination,
}: HomePageProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);

  const visibleDestinations = isOpen
    ? spreadIndex === 0
      ? destinations.slice(0, 2)
      : spreadIndex === 1
      ? destinations.slice(2, 6)
      : destinations.slice(6, 10)
    : destinations;

  const featuredDest = visibleDestinations[0] ?? destinations[0];
  const ticketDests = visibleDestinations.slice(1, 3);
  const indexDests = visibleDestinations.slice(3);

  const stampMap = new Map(stamps.map((s) => [s.destinationId, s]));
  const brandFontReady = useBrandFontReady();
  const featuredStamp = stampMap.get(featuredDest.id);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Editorial Masthead */}
      <header className="border-b border-[#1E324F]/25 pb-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9E2A2B]">
              PASPOR LOKAL
            </p>
            <h1
              className={`mt-1 font-brand text-[26px] font-semibold leading-tight tracking-[0.03em] text-[#0F1A2A] transition-opacity duration-150 sm:text-[32px] ${
                brandFontReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              PasKal
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#1E324F]">
              Setiap tempat punya cerita. Setiap perjalanan punya cap. Sentuh sampul kulit di bawah
              atau balik halamannya untuk meninjau catatan singgah Anda di Jakarta.
            </p>
          </div>

          <div className="lg:w-[430px]">
            <StampProgressStrip
              destinations={destinations}
              stamps={stamps}
              onSelectDestination={onSelectDestination}
              compact
            />
          </div>
        </div>
      </header>

      {/* Main 3D Interactive Passport Table */}
      <section aria-label="Paspor Interaktif 3D" className="mt-6">
        <div className="paper-sheet-aged relative overflow-hidden border border-[#1E324F]/30">
          <div className="h-[380px] w-full sm:h-[455px] lg:h-[500px]">
            <PassportScene
              isOpen={isOpen}
              spreadIndex={spreadIndex}
              onToggleOpen={() => setIsOpen((prev) => !prev)}
              onChangeSpread={setSpreadIndex}
              profile={profile}
              destinations={destinations}
              collectedStamps={stamps}
              reduceMotion={reduceMotion}
            />
          </div>

          {/* Handcrafted Document Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E324F]/25 bg-[#F4ECDC] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#0F1A2A] bg-[#0F1A2A] px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#F4ECDC] transition-colors hover:border-[#9E2A2B] hover:bg-[#9E2A2B] whitespace-nowrap"
              >
                <InkPassportIcon className="h-4 w-4" />
                <span>{isOpen ? 'Tutup Paspor' : 'Buka Paspor'}</span>
              </button>

              {!isOpen && (
                <span className="hidden font-hand text-base text-[#1E324F] sm:inline">
                  sentuh sampul atau tombol untuk membuka lembaran
                </span>
              )}
            </div>

            {isOpen ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpreadIndex((i) => Math.max(0, i - 1))}
                  disabled={spreadIndex === 0}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex min-h-[42px] items-center gap-1 border border-[#1E324F]/35 bg-[#F4ECDC] px-3 py-2 text-xs font-medium text-[#0F1A2A] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <InkChevronIcon direction="left" className="h-3.5 w-3.5" />
                  <span>Sebelumnya</span>
                </button>

                <span className="px-2 text-xs font-medium text-[#1E324F] whitespace-nowrap">
                  {SPREAD_LABELS[spreadIndex]}
                </span>

                <button
                  type="button"
                  onClick={() => setSpreadIndex((i) => Math.min(PASSPORT_TOTAL_SPREADS - 1, i + 1))}
                  disabled={spreadIndex === PASSPORT_TOTAL_SPREADS - 1}
                  aria-label="Halaman berikutnya"
                  className="inline-flex min-h-[42px] items-center gap-1 border border-[#1E324F]/35 bg-[#F4ECDC] px-3 py-2 text-xs font-medium text-[#0F1A2A] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <span>Berikutnya</span>
                  <InkChevronIcon direction="right" className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onGoToExplore}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#9E2A2B] bg-transparent px-4 py-2 text-xs font-semibold tracking-[0.04em] text-[#9E2A2B] transition-colors hover:bg-[#9E2A2B] hover:text-[#F4ECDC] whitespace-nowrap"
              >
                <InkCompassRoseIcon className="h-4 w-4" />
                <span>Buka Peta Kota</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Open Two-Page Passport Spread & Asymmetrical Memorabilia */}
      <section
        aria-label="Lembar Identitas dan Daftar Tempat"
        className="paper-sheet passport-spread-spine mt-8 border border-[#1E324F]/30"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Page: Authentic Passport Identity Ledger */}
          <aside className="passport-spine-lg-left relative border-b border-[#1E324F]/20 p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-b-0">
            <div className="flex items-baseline justify-between border-b border-[#1E324F]/25 pb-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9E2A2B]">
                Halaman Identitas
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#1E324F]">
                Hal. 01
              </span>
            </div>

            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#1E324F]/75">
                  Nama Pemegang
                </p>
                <p className="mt-1 border-b border-dotted border-[#1E324F]/45 pb-1 font-editorial text-xl font-semibold text-[#0F1A2A]">
                  {profile.name}
                </p>
              </div>

              {/* Corner Rubber Seal */}
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-[#9E2A2B]/80 text-center text-[#9E2A2B]"
              >
                <span className="text-[7px] font-semibold uppercase tracking-[0.14em]">
                  DISAHKAN
                </span>
                <span className="mt-0.5 font-editorial text-[9px] font-semibold uppercase">
                  JAKARTA
                </span>
              </div>
            </div>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-baseline justify-between gap-4 border-b border-dotted border-[#1E324F]/40 pb-1.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#1E324F]/80">
                  Nomor Paspor
                </dt>
                <dd className="font-medium tracking-[0.06em] text-[#0F1A2A]">
                  {profile.passportNumber}
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-b border-dotted border-[#1E324F]/40 pb-1.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#1E324F]/80">
                  Tanggal Terbit
                </dt>
                <dd className="text-[#0F1A2A]">{formatIndonesianDate(profile.issuedAt)}</dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-b border-dotted border-[#1E324F]/40 pb-1.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#1E324F]/80">
                  Asal Kota
                </dt>
                <dd className="text-[#0F1A2A]">{profile.originCity}</dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-b border-dotted border-[#1E324F]/40 pb-1.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#1E324F]/80">
                  Jumlah Cap
                </dt>
                <dd className="font-semibold text-[#9E2A2B] tabular-nums">
                  {stamps.length} dari {destinations.length}
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4 border-b border-dotted border-[#1E324F]/40 pb-1.5">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#1E324F]/80">
                  Lencana Terbuka
                </dt>
                <dd className="font-medium text-[#0F1A2A] tabular-nums">
                  {unlockedAchievementIds.length} dari {achievements.length}
                </dd>
              </div>
            </dl>

            {/* Handwritten Passport Signature */}
            <div className="mt-6 border-t border-[#1E324F]/20 pt-4">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#1E324F]/75">
                Tanda Tangan Pemegang
              </span>
              <p className="mt-1 font-hand text-3xl leading-none text-[#0F1A2A]">{profile.name}</p>
              <p className="mt-3 font-hand text-base text-[#1E324F]">
                “setiap tempat punya cerita, setiap perjalanan punya cap.”
              </p>
            </div>
          </aside>

          {/* Right Page: Asymmetrical Scrapbook Destination Layout */}
          <div className="passport-spine-lg-right p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1E324F]/25 pb-2">
              <h2 className="font-editorial text-xl font-semibold text-[#0F1A2A]">
                {isOpen ? 'Tempat pada Halaman Ini' : 'Catatan Singgah di Jakarta'}
              </h2>
              <button
                type="button"
                onClick={onGoToExplore}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E2A2B] hover:underline whitespace-nowrap"
              >
                <span>Lihat di Peta Kota</span>
                <InkArrowIcon className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 1. Featured Large Memorabilia Entry */}
            <article className="relative mt-5 border-b border-[#1E324F]/20 pb-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <button
                    type="button"
                    onClick={() => onSelectDestination(featuredDest.id)}
                    className="group block w-full text-left"
                  >
                    <div className="border border-[#1E324F]/30 bg-[#EAE0CC] p-1.5 sm:-rotate-[0.9deg]">
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <DestinationVisual destination={featuredDest} />
                      </div>
                    </div>
                  </button>
                </div>

                <div className="relative flex flex-col justify-between sm:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#1E324F]">
                      <span className="font-semibold text-[#9E2A2B]">{featuredDest.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredDest.area}</span>
                      <span aria-hidden="true">·</span>
                      <span>Hal. {featuredDest.pageNumber ?? 2}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectDestination(featuredDest.id)}
                      className="mt-1 text-left"
                    >
                      <h3 className="font-editorial text-2xl font-semibold text-[#0F1A2A] hover:text-[#9E2A2B]">
                        {featuredDest.name}
                      </h3>
                    </button>

                    <p className="mt-2 text-xs leading-relaxed text-[#1E324F]">
                      {featuredDest.story}
                    </p>

                    {featuredDest.marginNote && (
                      <p className="mt-2 font-hand text-base text-[#9E2A2B]">
                        catatan: {featuredDest.marginNote}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectDestination(featuredDest.id)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border-b border-[#9E2A2B] py-1 text-xs font-semibold text-[#9E2A2B] hover:text-[#7A1F20]"
                    >
                      <span>Buka Lembar Destinasi</span>
                      <InkArrowIcon className="h-3.5 w-3.5" />
                    </button>

                    <div className="pointer-events-none shrink-0">
                      <PassportStamp
                        destination={featuredDest}
                        collected={featuredStamp}
                        size={74}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* 2. Two Ticket-Like Secondary Entries (staggered & rotated) */}
            {ticketDests.length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {ticketDests.map((dest, idx) => {
                  const collected = stampMap.get(dest.id);
                  const tiltClass = idx % 2 === 0 ? 'sm:rotate-[1.1deg]' : 'sm:-rotate-[1deg]';
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => onSelectDestination(dest.id)}
                      className={`ticket-stub flex flex-col justify-between p-3.5 text-left transition-colors hover:border-[#9E2A2B] ${tiltClass}`}
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <div className="h-16 w-20 shrink-0 overflow-hidden border border-[#1E324F]/25 bg-[#EAE0CC]">
                            <DestinationVisual destination={dest} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.12em] text-[#9E2A2B]">
                              {dest.category} · Hal. {dest.pageNumber ?? 2}
                            </p>
                            <h3 className="mt-0.5 font-editorial text-base font-semibold leading-snug text-[#0F1A2A]">
                              {dest.name}
                            </h3>
                            <p className="mt-0.5 text-[11px] text-[#1E324F]">{dest.area}</p>
                          </div>
                        </div>

                        {dest.marginNote && (
                          <p className="mt-2 font-hand text-base leading-snug text-[#1E324F]">
                            “{dest.marginNote}”
                          </p>
                        )}
                      </div>

                      <div className="ticket-perforated-edge mt-3 flex items-center justify-between pt-2 text-[11px]">
                        <span className={collected ? 'font-semibold text-[#9E2A2B]' : 'text-[#1E324F]'}>
                          {collected ? 'Sudah Dicap' : 'Belum Dicap'}
                        </span>
                        {collected ? (
                          <InkCheckNibIcon className="h-4 w-4 text-[#9E2A2B]" />
                        ) : (
                          <InkPinMarkerIcon className="h-4 w-4 text-[#1E324F]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3. Editorial Text Index List for Remaining Destinations */}
            {indexDests.length > 0 && (
              <div className="mt-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E324F]">
                  Indeks Lembar Lainnya
                </p>
                <ul className="mt-2 divide-y divide-[#1E324F]/15 border-t border-b border-[#1E324F]/20">
                  {indexDests.map((dest) => {
                    const collected = stampMap.get(dest.id);
                    return (
                      <li key={dest.id}>
                        <button
                          type="button"
                          onClick={() => onSelectDestination(dest.id)}
                          className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-[#EAE0CC]/45"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                              <span className="font-editorial text-base font-semibold text-[#0F1A2A]">
                                {dest.name}
                              </span>
                              <span className="text-[11px] text-[#1E324F]">
                                {dest.category} · {dest.area}
                              </span>
                            </div>
                            {dest.marginNote && (
                              <p className="font-hand text-sm text-[#1E324F]/85">
                                {dest.marginNote}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 items-center gap-3">
                            <span className="text-[11px] uppercase tracking-[0.1em] text-[#1E324F]">
                              Hal. {dest.pageNumber ?? 2}
                            </span>
                            {collected ? (
                              <InkCheckNibIcon className="h-4 w-4 text-[#9E2A2B]" />
                            ) : (
                              <InkPinMarkerIcon className="h-4 w-4 text-[#1E324F]/60" />
                            )}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
