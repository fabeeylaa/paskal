import { useEffect, useState } from 'react';
import { Destination } from '../types/paskal';
import { InkCompassRoseIcon } from './InkIcons';

interface DestinationVisualProps {
  destination: Destination;
  className?: string;
}

const PRIMARY_HOST = 'https://thumb.wikimedia.org/';
const BACKUP_HOST = 'https://upload.wikimedia.org/';

/**
 * Foto asli destinasi (Wikimedia Commons, berlisensi bebas).
 * Jika server thumbnail gagal, coba host cadangan Wikimedia;
 * jika tetap gagal, tampilkan kartu nama tempat sebagai pengganti.
 */
export function DestinationVisual({ destination, className = '' }: DestinationVisualProps) {
  const [src, setSrc] = useState(destination.imageUrl);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSrc(destination.imageUrl);
    setFailed(false);
    setLoaded(false);
  }, [destination.imageUrl]);

  const handleError = () => {
    if (src && src.startsWith(PRIMARY_HOST)) {
      setSrc(src.replace(PRIMARY_HOST, BACKUP_HOST));
      return;
    }
    setFailed(true);
  };

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`${destination.name} — ${destination.shortSubtitle}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`h-full w-full rounded-3xl bg-[#EDE3D1] object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-[#EDE3D1] p-6 text-center rounded-3xl ${className}`}
    >
      <InkCompassRoseIcon className="h-10 w-10 text-accent" />
      <p className="mt-2 font-brand text-lg font-bold text-[#14161C]">
        {destination.name}
      </p>
      <p className="text-xs text-[#6B7280]">{destination.area}</p>
    </div>
  );
}
