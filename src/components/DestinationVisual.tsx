import { useState } from 'react';
import { ArtworkVariant, Destination } from '../types/paskal';
import { InkCompassRoseIcon } from './InkIcons';

interface DestinationVisualProps {
  destination: Destination;
  className?: string;
}

/**
 * Vintage archival SVG lithographs for destinations without generated photography,
 * strictly rendered in the 4-color passport palette (parchment, brick red, ink navy, blue-black).
 */
function HeritageLithograph({ variant, name }: { variant: ArtworkVariant; name: string }) {
  if (variant === 'pecenongan') {
    return (
      <svg
        viewBox="0 0 800 600"
        className="h-full w-full object-cover"
        role="img"
        aria-label={`Ilustrasi arsip ${name}`}
      >
        <rect width="800" height="600" fill="#1E324F" />
        <rect x="24" y="24" width="752" height="552" fill="none" stroke="#F4ECDC" strokeWidth="2" opacity="0.45" />
        <circle cx="400" cy="240" r="185" fill="#9E2A2B" opacity="0.24" />
        {[160, 280, 400, 520, 640].map((lx, idx) => (
          <g key={lx}>
            <line x1={lx} y1="60" x2={lx} y2={130 + (idx % 2) * 20} stroke="#F4ECDC" strokeWidth="2" />
            <ellipse
              cx={lx}
              cy={162 + (idx % 2) * 20}
              rx="26"
              ry="34"
              fill="#9E2A2B"
              stroke="#F4ECDC"
              strokeWidth="2"
            />
            <line
              x1={lx - 20}
              y1={162 + (idx % 2) * 20}
              x2={lx + 20}
              y2={162 + (idx % 2) * 20}
              stroke="#F4ECDC"
              strokeWidth="1.2"
              opacity="0.7"
            />
          </g>
        ))}
        <path
          d="M60 490 V290 H250 V260 H550 V290 H740 V490 Z"
          fill="#0F1A2A"
          stroke="#F4ECDC"
          strokeWidth="2"
        />
        <rect x="120" y="340" width="90" height="110" fill="#F4ECDC" opacity="0.14" />
        <rect x="310" y="320" width="180" height="140" fill="#F4ECDC" opacity="0.22" />
        <rect x="590" y="340" width="90" height="110" fill="#F4ECDC" opacity="0.14" />
        <line x1="60" y1="490" x2="740" y2="490" stroke="#F4ECDC" strokeWidth="2.5" />
        <text
          x="400"
          y="540"
          textAnchor="middle"
          fill="#F4ECDC"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="600"
          fontSize="24"
          letterSpacing="4"
        >
          SENJA KULINER PECENONGAN
        </text>
      </svg>
    );
  }

  if (variant === 'pasar-senen') {
    return (
      <svg
        viewBox="0 0 800 600"
        className="h-full w-full object-cover"
        role="img"
        aria-label={`Ilustrasi arsip ${name}`}
      >
        <rect width="800" height="600" fill="#EAE0CC" />
        <rect x="24" y="24" width="752" height="552" fill="none" stroke="#1E324F" strokeWidth="2" opacity="0.35" />
        <rect x="330" y="95" width="140" height="365" fill="#F4ECDC" stroke="#0F1A2A" strokeWidth="2.5" />
        <polygon points="320,95 400,45 480,95" fill="#9E2A2B" stroke="#0F1A2A" strokeWidth="2" />
        <circle cx="400" cy="170" r="42" fill="#F4ECDC" stroke="#0F1A2A" strokeWidth="3" />
        <line x1="400" y1="170" x2="400" y2="142" stroke="#0F1A2A" strokeWidth="3" />
        <line x1="400" y1="170" x2="424" y2="180" stroke="#9E2A2B" strokeWidth="2.5" />
        <rect x="90" y="240" width="240" height="220" fill="#F4ECDC" stroke="#0F1A2A" strokeWidth="2.5" />
        <rect x="470" y="240" width="240" height="220" fill="#F4ECDC" stroke="#0F1A2A" strokeWidth="2.5" />
        {[140, 220, 520, 600].map((ax) => (
          <path
            key={ax}
            d={`M${ax} 460 V370 A30 30 0 0 1 ${ax + 60} 370 V460`}
            fill="#1E324F"
            opacity="0.16"
            stroke="#0F1A2A"
            strokeWidth="2"
          />
        ))}
        <rect x="130" y="435" width="60" height="14" fill="#9E2A2B" />
        <rect x="135" y="420" width="52" height="14" fill="#1E324F" />
        <line x1="70" y1="460" x2="730" y2="460" stroke="#0F1A2A" strokeWidth="3" />
        <text
          x="400"
          y="532"
          textAnchor="middle"
          fill="#0F1A2A"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="600"
          fontSize="24"
          letterSpacing="3"
        >
          PASAR SENEN · 1735
        </text>
      </svg>
    );
  }

  if (variant === 'menteng') {
    return (
      <svg
        viewBox="0 0 800 600"
        className="h-full w-full object-cover"
        role="img"
        aria-label={`Ilustrasi arsip ${name}`}
      >
        <rect width="800" height="600" fill="#EAE0CC" />
        <rect x="24" y="24" width="752" height="552" fill="none" stroke="#1E324F" strokeWidth="2" opacity="0.35" />
        <circle cx="190" cy="230" r="110" fill="#1E324F" opacity="0.16" />
        <circle cx="610" cy="220" r="120" fill="#1E324F" opacity="0.16" />
        <path
          d="M150 455 V295 H260 V225 H540 V295 H650 V455 Z"
          fill="#F4ECDC"
          stroke="#0F1A2A"
          strokeWidth="2.5"
        />
        <polygon points="240,225 400,145 560,225" fill="#9E2A2B" opacity="0.9" stroke="#0F1A2A" strokeWidth="2" />
        <rect x="355" y="340" width="90" height="115" fill="#1E324F" opacity="0.18" stroke="#0F1A2A" strokeWidth="2" />
        <rect x="190" y="330" width="110" height="70" fill="#1E324F" opacity="0.12" stroke="#0F1A2A" strokeWidth="2" />
        <rect x="500" y="330" width="110" height="70" fill="#1E324F" opacity="0.12" stroke="#0F1A2A" strokeWidth="2" />
        <ellipse cx="400" cy="485" rx="165" ry="22" fill="none" stroke="#1E324F" strokeWidth="2" opacity="0.55" />
        <text
          x="400"
          y="542"
          textAnchor="middle"
          fill="#0F1A2A"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="600"
          fontSize="24"
          letterSpacing="3"
        >
          TUINSTAD MENTENG · 1912
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 600"
      className="h-full w-full object-cover"
      role="img"
      aria-label={`Ilustrasi arsip ${name}`}
    >
      <rect width="800" height="600" fill="#F4ECDC" />
      <rect x="24" y="24" width="752" height="552" fill="none" stroke="#9E2A2B" strokeWidth="2" opacity="0.35" />
      <circle cx="400" cy="255" r="145" fill="#1E324F" />
      <circle cx="400" cy="255" r="122" fill="none" stroke="#F4ECDC" strokeWidth="1" opacity="0.28" />
      <circle cx="400" cy="255" r="98" fill="none" stroke="#F4ECDC" strokeWidth="1" opacity="0.28" />
      <circle cx="400" cy="255" r="46" fill="#9E2A2B" />
      <circle cx="400" cy="255" r="10" fill="#F4ECDC" />
      <rect x="110" y="380" width="580" height="86" fill="#EAE0CC" stroke="#0F1A2A" strokeWidth="2.5" />
      {[160, 260, 360, 460, 560, 640].map((px) => (
        <line key={px} x1={px} y1="380" x2={px} y2="466" stroke="#0F1A2A" strokeWidth="2" />
      ))}
      <text
        x="400"
        y="534"
        textAnchor="middle"
        fill="#0F1A2A"
        fontFamily="Fraunces, Georgia, serif"
        fontWeight="600"
        fontSize="24"
        letterSpacing="3"
      >
        MELAWAI &amp; BLOK M · KEBAYORAN
      </text>
    </svg>
  );
}

export function DestinationVisual({ destination, className = '' }: DestinationVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (destination.imageUrl && !imgFailed) {
    return (
      <img
        src={destination.imageUrl}
        alt={`${destination.name} — ${destination.shortSubtitle}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  if (destination.artworkVariant) {
    return <HeritageLithograph variant={destination.artworkVariant} name={destination.name} />;
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-[#EAE0CC] p-6 text-center ${className}`}
    >
      <InkCompassRoseIcon className="h-10 w-10 text-[#9E2A2B]" />
      <p className="mt-2 font-brand text-lg font-semibold text-[#0F1A2A]">
        {destination.name}
      </p>
      <p className="text-xs text-[#1E324F]">{destination.area}</p>
    </div>
  );
}
