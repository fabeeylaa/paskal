import { useEffect, useRef } from 'react';
import { CollectedStamp, Destination } from '../../types/paskal';
import { drawStampOnCanvas } from '../../utils/proceduralTextures';

interface PassportStampProps {
  destination: Destination;
  collected?: CollectedStamp;
  size?: number;
  className?: string;
}

/**
 * Renders a crisp high-DPI canvas rubber-stamp preview (or unvisited outline)
 * matching the exact visual identity of the 3D passport pages.
 */
export function PassportStamp({
  destination,
  collected,
  size = 148,
  className = '',
}: PassportStampProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dim = 300;
    canvas.width = dim * dpr;
    canvas.height = dim * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, dim, dim);

    const previewStamp: CollectedStamp = collected ?? {
      destinationId: destination.id,
      collectedAt: '2026-12-05T10:00:00.000Z',
      rotationDeg: destination.stampConfig.baseAngle,
      offsetX: 0,
      offsetY: 0,
      inkOpacity: 0.32,
      verifiedViaDemo: false,
    };

    drawStampOnCanvas(ctx, dim / 2, dim / 2, destination, previewStamp, collected ? 1 : 0.45);
  }, [destination, collected]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={className}
      aria-label={
        collected
          ? `Cap resmi ${destination.name}`
          : `Pratinjau cap ${destination.name} (belum dikumpulkan)`
      }
    />
  );
}
