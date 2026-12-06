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
  { route: 'passport', label: 'Paspor', icon: InkPassportIcon },
  { route: 'explore', label: 'Jelajah', icon: InkCompassRoseIcon },
  { route: 'collections', label: 'Koleksi', icon: InkRibbonMedalIcon },
  { route: 'journal', label: 'Jurnal', icon: InkJournalNibIcon },
  { route: 'profile', label: 'Profil', icon: InkTravelerProfileIcon },
];

export function BottomNavigation({ currentRoute, onNavigate }: BottomNavigationProps) {
  const activeNav = currentRoute === 'detail' ? 'explore' : currentRoute;

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#1E324F]/25 bg-[#F4ECDC] md:hidden animate-[navGlowPulse_3s_ease-in-out_infinite]"
    >
      <div className="grid h-16 grid-cols-5 items-center">
        {MOBILE_NAV_ITEMS.map(({ route, label, icon: Icon }) => {
          const isActive = activeNav === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => onNavigate(route)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive
                  ? 'text-[#9E2A2B] animate-[shadowFloat_2.5s_ease-in-out_infinite]'
                  : 'text-[#1E324F] hover:text-[#0F1A2A] hover:animate-[shadowFloat_2s_ease-in-out_infinite] hover:animate-none'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 right-3 left-3 h-[2px] bg-[#9E2A2B] animate-[navSlideActive_0.4s_cubic-bezier(0.34,1.56,0.64,1)]" />
              )}
              <Icon className={`h-5 w-5 transition-transform ${isActive ? 'scale-105' : 'group-hover:scale-110'}`} />
              <span className={`text-[11px] leading-none ${isActive ? 'font-semibold' : 'font-normal'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
