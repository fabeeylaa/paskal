import { AppRoute } from '../../types/paskal';
import { useBrandFontReady } from '../../hooks/useBrandFontReady';

interface HeaderProps {
  currentRoute: AppRoute;
  collectedCount: number;
  totalCount: number;
  demoMode: boolean;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string }> = [
  { route: 'passport', label: 'Beranda' },
  { route: 'explore', label: 'Rute' },
  { route: 'collections', label: 'Lencana' },
  { route: 'journal', label: 'Catatan' },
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
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Logo */}
        <button
          type="button"
          onClick={() => onNavigate('passport')}
          className="group flex shrink-0 flex-col items-start text-left whitespace-nowrap"
        >
          <span className="text-[9px] font-semibold uppercase leading-none tracking-[0.22em] text-[#F07F1F]">
            PASPOR LOKAL
          </span>
          <span
            className={`mt-0.5 font-brand text-[20px] font-bold leading-none tracking-[0.03em] text-[#14161C] transition-colors group-hover:text-[#F07F1F] ${
              brandFontReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            PasKal
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ route, label }) => {
            const isActive = activeNav === route;
            return (
              <button
                key={route}
                type="button"
                onClick={() => onNavigate(route)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F07F1F]/10 text-[#F07F1F]'
                    : 'text-[#6B7280] hover:text-[#14161C] hover:bg-[#F9FAFB]'
                }`}
              >
                <span>{label}</span>
                {isActive && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-[#F07F1F]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Progress Counter */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="rounded-full bg-[#F9FAFB] px-3 py-1.5 text-xs font-medium text-[#6B7280]">
            <span className="font-semibold text-[#F07F1F] tabular-nums">
              {collectedCount}
            </span>{' '}
            dari {totalCount} Cap
          </div>
          {demoMode && (
            <span className="rounded-full bg-[#F07F1F] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
              Demo
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
