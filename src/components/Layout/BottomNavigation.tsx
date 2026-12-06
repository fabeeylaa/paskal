import { ComponentType } from 'react';
import { AppRoute } from '../../types/paskal';
import {
  InkCompassRoseIcon,
  InkJournalNibIcon,
  InkPassportIcon,
  InkRibbonMedalIcon,
  InkTravelerProfileIcon,
} from '../InkIcons';

interface BottomNavigationProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const MOBILE_NAV_ITEMS: Array<{
  route: AppRoute;
  label: string;
  icon: ComponentType<{ className?: string }>;
}> = [
  { route: 'passport', label: 'Beranda', icon: InkPassportIcon },
  { route: 'explore', label: 'Rute', icon: InkCompassRoseIcon },
  { route: 'collections', label: 'Perjalanan', icon: InkRibbonMedalIcon },
  { route: 'journal', label: 'Lainnya', icon: InkJournalNibIcon },
  { route: 'profile', label: 'Pengaturan', icon: InkTravelerProfileIcon },
];

export function BottomNavigation({ currentRoute, onNavigate }: BottomNavigationProps) {
  const activeNav = currentRoute === 'detail' ? 'explore' : currentRoute;

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed bottom-0 left-0 right-0 z-40 rounded-t-3xl border-t border-[#E5E7EB] bg-[#FFFFFF] md:hidden"
    >
      <div className="grid h-20 grid-cols-5 items-center px-2 pb-2">
        {MOBILE_NAV_ITEMS.map(({ route, label, icon: Icon }) => {
          const isActive = activeNav === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              aria-current={isActive ? 'page' : undefined}
              className={`nav-tab relative flex h-full flex-col items-center justify-center gap-1.5 transition-colors ${
                isActive ? 'text-accent' : 'text-[#6B7280]'
              }`}
            >
              {isActive && <span key={`bg-${route}`} className="nav-tab-bg" aria-hidden="true" />}
              <Icon
                className={`nav-tab-icon relative h-7 w-7 ${
                  isActive ? 'text-accent' : 'text-[#9CA3AF]'
                }`}
              />
              <span className={`relative text-[11px] leading-none transition-colors ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
