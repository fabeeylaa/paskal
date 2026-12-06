import { useEffect, useState } from 'react';

/**
 * Ensures Fraunces (600) and Caveat (500) finish loading before revealing the
 * PasKal brand title or baking 3D passport CanvasTexture layers.
 */
export function useBrandFontReady(): boolean {
  const [ready, setReady] = useState<boolean>(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return true;
    return (
      document.fonts.check('600 24px "Fraunces"') &&
      document.fonts.check('600 86px "Fraunces"') &&
      document.fonts.check('500 24px "Caveat"')
    );
  });

  useEffect(() => {
    if (ready || typeof document === 'undefined' || !('fonts' in document)) return;
    let active = true;

    Promise.race([
      Promise.all([
        document.fonts.load('600 24px "Fraunces"'),
        document.fonts.load('600 86px "Fraunces"'),
        document.fonts.load('500 24px "Caveat"'),
        document.fonts.ready,
      ]),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 1800);
      }),
    ]).finally(() => {
      if (active) setReady(true);
    });

    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
}
