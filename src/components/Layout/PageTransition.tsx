import { ReactNode } from 'react';

interface PageTransitionProps {
  routeKey: string;
  reduceMotion: boolean;
  children: ReactNode;
}

export function PageTransition({ routeKey, reduceMotion, children }: PageTransitionProps) {
  return (
    <div
      key={routeKey}
      className={reduceMotion ? 'w-full' : 'w-full animate-[fadeIn_120ms_ease-out]'}
    >
      {children}
    </div>
  );
}
