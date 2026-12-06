import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CollectedStamp, Destination } from '../../types/paskal';
import { drawStampOnCanvas } from '../../utils/proceduralTextures';

interface StampImpressionProps {
  destination: Destination;
  stamp: CollectedStamp;
  progress: number; // 0 = hidden, 0..1 = ink blooming & settling
}

export function StampImpression({ destination, stamp, progress }: StampImpressionProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 512);
    drawStampOnCanvas(ctx, 256, 256, destination, stamp, 1);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [destination, stamp]);

  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
    [texture]
  );

  useEffect(() => {
    // Ink spreads subtly from 0.94 to 1.01 and settles at 1.0
    const clamped = Math.max(0, Math.min(1, progress));
    material.opacity = clamped * stamp.inkOpacity;
  }, [progress, stamp.inkOpacity, material]);

  useEffect(() => {
    return () => {
      texture.dispose();
      material.dispose();
    };
  }, [texture, material]);

  if (progress <= 0.01) return null;

  const spreadScale = 0.94 + Math.sin(Math.min(progress, 1) * Math.PI * 0.5) * 0.06;

  return (
    <mesh
      position={[0, 0.025, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[spreadScale, spreadScale, 1]}
      material={material}
    >
      <planeGeometry args={[1.45, 1.45]} />
    </mesh>
  );
}
