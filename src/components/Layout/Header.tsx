import { AppRoute } from '../../types/paskal';
import { useBrandFontReady } from '../../hooks/useBrandFontReady';
import { InkCheckNibIcon } from '../InkIcons';

interface HeaderProps {
  currentRoute: AppRoute;
  collectedCount: number;
  totalCount: number;
  demoMode: boolean;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: 'passport', label: 'Paspor' },
  { route: 'explore', label: 'Jelajah' },
  { route: 'collections', label: 'Koleksi' },
  { route: 'journal', label: 'Jurnal' },
  { route: 'profile', label: 'Profil' },
];

export function Header({
  currentRoute,
  collectedCount,
  totalCount,
  demoMode,
  onNavigate,
}: HeaderProps) {
  const activeNav = currentRoute === 'detail' ? 'explore' : currentRoute;
  const brandFontReady = useBrandFontReady();

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E324F]/25 bg-[#F4ECDC]/95">
      <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Stacked Editorial Brand Lockup (no separator) */}
        <button
          type="button"
          onClick={() => onNavigate('passport')}
          className="group flex shrink-0 flex-col items-start text-left whitespace-nowrap"
        >
          <span className="text-[9px] font-semibold uppercase leading-none tracking-[0.22em] text-[#9E2A2B]">
            PASPOR LOKAL
          </span>
          <span
            className={`mt-0.5 font-brand text-[18px] font-semibold leading-none tracking-[0.03em] text-[#0F1A2A] transition-opacity group-hover:text-[#9E2A2B] ${
              brandFontReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            PasKal
          </span>
        </button>

        {/* Zone 2: Desktop Editorial Navigation Links */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map(({ route, label }) => {
            const isActive = activeNav === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex shrink-0 items-center gap-1 py-1.5 text-sm tracking-[0.02em] transition-colors whitespace-nowrap ${
                  isActive
                    ? 'font-semibold text-[#9E2A2B]'
                    : 'font-normal text-[#1E324F] hover:text-[#0F1A2A]'
                }`}
              >
                <span>{label}</span>
                {isActive && (
                  <>
                    <InkCheckNibIcon className="h-3 w-3 text-[#9E2A2B]" />
                    <span className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#9E2A2B]" />
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Perforated Ticket Stub Counter */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="flex min-h-[40px] shrink-0 items-center gap-2 border border-dashed border-[#1E324F]/45 bg-[#EAE0CC]/75 px-3 py-1.5 text-xs font-medium text-[#0F1A2A] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] whitespace-nowrap"
          >
            <span className="font-semibold text-[#9E2A2B] tabular-nums">
              {collectedCount} dari {totalCount} Cap
            </span>
            {demoMode && (
              <>
                <span aria-hidden="true" className="text-[#1E324F]/40">
                  |
                </span>
                <span className="font-hand text-base leading-none text-[#1E324F]">Mode Demo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
