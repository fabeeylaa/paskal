import { useState } from 'react';
import { ArtworkVariant, Destination } from '../types/paskal';
import { InkCompassRoseIcon } from './InkIcons';

interface DestinationVisualProps {
  destination: Destination;
  className?: string;
}

// Flat vector illustrations with dome crop, green/blue/red/cream palette
function FlatVectorScene({ variant, name }: { variant: ArtworkVariant; name: string }) {
  if (variant === 'pecenongan') {
    return (
      <div className="relative aspect-[4/3] overflow-hidden">
        <svg viewBox="0 0 400 300" className="h-full w-full object-cover">
          {/* Background hills */}
          <path d="M0 280 Q100 260 200 280 T400 280 V300 H0 Z" fill="#D1FAE5" />
          <path d="M0 260 Q100 240 200 260 T400 260 V300 H0 Z" fill="#F0F9FF" />
          
          {/* Buildings */}
          <rect x="40" y="180" width="80" height="100" fill="#FEF3C7" />
          <rect x="50" y="200" width="30" height="40" fill="#F07F1F" />
          <rect x="130" y="160" width="70" height="120" fill="#E0E7FF" />
          <polygon points="165,120 200,90 235,120" fill="#F07F1F" />
          <rect x="240" y="170" width="90" height="110" fill="#FEF3C7" />
          <rect x="250" y="190" width="35" height="60" fill="#FFFFFF" />
          <rect x="305" y="190" width="35" height="60" fill="#FFFFFF" />
          
          {/* Trees */}
          <circle cx="30" cy="190" r="15" fill="#86EFAC" />
          <circle cx="360" cy="200" r="20" fill="#86EFAC" />
          
          {/* Dome arch */}
          <path d="M0 240 Q200 280 400 240 L400 300 H0 Z" fill="none" />
          
          {/* Decorative sun */}
          <circle cx="350" cy="60" r="25" fill="#FDE68A" opacity="0.8" />
          <path d="M350 25 V15 M350 115 V125 M25 60 H35 M675 60 H685" stroke="#FDE68A" strokeWidth="3" />
          
          <text x="200" y="275" textAnchor="middle" fill="#F07F1F" fontSize="12" fontWeight="600">
            PECENONGAN
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'pasar-senen') {
    return (
      <div className="relative aspect-[4/3] overflow-hidden">
        <svg viewBox="0 0 400 300" className="h-full w-full object-cover">
          {/* Background hills */}
          <path d="M0 260 Q100 240 200 260 T400 260 V300 H0 Z" fill="#E0E7FF" />
          <path d="M0 275 Q150 255 300 275 T400 275 V300 H0 Z" fill="#D1FAE5" />
          
          {/* Building (station style) */}
          <rect x="100" y="140" width="200" height="130" fill="#FEF3C7" />
          <polygon points="100,140 200,90 300,140" fill="#F07F1F" />
          <rect x="150" y="150" width="100" height="90" fill="#FFFFFF" />
          <rect x="130" y="140" width="20" height="130" fill="#FFFFFF" />
          <rect x="250" y="140" width="20" height="130" fill="#FFFFFF" />
          <rect x="200" y="100" width="30" height="50" fill="#F07F1F" />
          <circle cx="215" cy="125" r="8" fill="#FFFFFF" />
          
          {/* Stalls */}
          <path d="M50 200 L80 160 L110 200 L110 220 L50 220 Z" fill="#FDE68A" stroke="#F07F1F" strokeWidth="2" />
          <path d="M290 200 L320 160 L350 200 L350 220 L290 220 Z" fill="#FDE68A" stroke="#F07F1F" strokeWidth="2" />
          
          {/* Trees */}
          <circle cx="30" cy="180" r="18" fill="#86EFAC" />
          <circle cx="370" cy="190" r="22" fill="#86EFAC" />
          
          {/* Decorative sun */}
          <circle cx="50" cy="50" r="20" fill="#FDE68A" opacity="0.9" />
          <path d="M50 20 V10 M50 90 V100 M20 50 H30 M80 50 H90" stroke="#FDE68A" strokeWidth="2" />
          
          <text x="200" y="285" textAnchor="middle" fill="#F07F1F" fontSize="12" fontWeight="600">
            PASAR SENEN
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'menteng') {
    return (
      <div className="relative aspect-[4/3] overflow-hidden">
        <svg viewBox="0 0 400 300" className="h-full w-full object-cover">
          {/* Background hills */}
          <path d="M0 270 Q100 250 200 270 T400 270 V300 H0 Z" fill="#DCfce7" />
          <path d="M0 280 Q150 260 300 280 T400 280 V300 H0 Z" fill="#E0E7FF" />
          
          {/* Trees */}
          <circle cx="40" cy="180" r="25" fill="#86EFAC" />
          <circle cx="80" cy="170" r="30" fill="#86EFAC" />
          <circle cx="360" cy="180" r="28" fill="#86EFAC" />
          <circle cx="320" cy="170" r="32" fill="#86EFAC" />
          
          {/* Building */}
          <rect x="120" y="150" width="160" height="120" fill="#FEF3C7" />
          <polygon points="120,150 200,110 280,150" fill="#F07F1F" />
          <rect x="150" y="170" width="100" height="100" fill="#FFFFFF" />
          <rect x="150" y="170" width="50" height="30" fill="#F07F1F" />
          <rect x="200" y="170" width="50" height="30" fill="#F07F1F" />
          
          {/* Path */}
          <path d="M50 250 Q200 230 350 250" fill="none" stroke="#E5E7EB" strokeWidth="8" />
          
          {/* Decorative sun */}
          <circle cx="350" cy="60" r="22" fill="#FDE68A" opacity="0.8" />
          <path d="M350 28 V18 M350 102 V112 M28 60 H38 M672 60 H682" stroke="#FDE68A" strokeWidth="3" />
          
          <text x="200" y="285" textAnchor="middle" fill="#F07F1F" fontSize="12" fontWeight="600">
            MENTENG
          </text>
        </svg>
      </div>
    );
  }

  // Default - Blok M style
  return (
    <div className="relative aspect-[4/3] overflow-hidden">
      <svg viewBox="0 0 400 300" className="h-full w-full object-cover">
        {/* Background hills */}
        <path d="M0 265 Q100 245 200 265 T400 265 V300 H0 Z" fill="#E0E7FF" />
        <path d="M0 275 Q150 255 300 275 T400 275 V300 H0 Z" fill="#D1FAE5" />
        
        {/* Buildings */}
        <rect x="40" y="150" width="100" height="130" fill="#FEF3C7" />
        <rect x="50" y="170" width="40" height="70" fill="#F07F1F" />
        <rect x="180" y="140" width="140" height="140" fill="#E0E7FF" />
        <rect x="200" y="160" width="40" height="90" fill="#FFFFFF" />
        <rect x="260" y="160" width="40" height="90" fill="#FFFFFF" />
        <polygon points="180,140 250,100 320,140" fill="#F07F1F" />
        
        {/* Shop signs */}
        <rect x="60" y="210" width="20" height="15" fill="#FDE68A" />
        <rect x="220" y="220" width="15" height="15" fill="#FDE68A" />
        
        {/* Trees */}
        <circle cx="30" cy="190" r="18" fill="#86EFAC" />
        <circle cx="370" cy="185" r="22" fill="#86EFAC" />
        
        {/* Decorative sun */}
        <circle cx="50" cy="50" r="20" fill="#FDE68A" opacity="0.9" />
        <path d="M50 20 V10 M50 90 V100 M20 50 H30 M80 50 H90" stroke="#FDE68A" strokeWidth="2" />
        
        <text x="200" y="285" textAnchor="middle" fill="#F07F1F" fontSize="12" fontWeight="600">
          BLOK M
        </text>
      </svg>
    </div>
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
        className={`h-full w-full object-cover rounded-3xl ${className}`}
      />
    );
  }

  if (destination.artworkVariant) {
    return <FlatVectorScene variant={destination.artworkVariant} name={destination.name} />;
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-[#E3EFEF] p-6 text-center rounded-3xl ${className}`}
    >
      <InkCompassRoseIcon className="h-10 w-10 text-[#F07F1F]" />
      <p className="mt-2 font-brand text-lg font-bold text-[#14161C]">
        {destination.name}
      </p>
      <p className="text-xs text-[#6B7280]">{destination.area}</p>
    </div>
  );
}
