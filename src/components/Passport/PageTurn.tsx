import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PageTurnProps {
  active: boolean;
  direction: 'next' | 'prev';
  progress: number; // 0..1
  bookWidth: number;
  bookHeight: number;
  pageThickness: number;
}

/**
 * Renders a flexible curved paper sheet turning from right-to-left ('next')
 * or left-to-right ('prev') with realistic page-bend arc along the spine.
 */
export function PageTurn({
  active,
  direction,
  progress,
  bookWidth,
  bookHeight,
  pageThickness,
}: PageTurnProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pageW = bookWidth - 0.09;
  const pageH = bookHeight - 0.09;

  const { geometry, basePositions } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(pageW, pageH, 20, 4);
    // Rotate flat onto XZ plane and shift pivot to spine (x = 0)
    geo.rotateX(-Math.PI / 2);
    geo.translate(pageW / 2, 0, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array as Float32Array);
    return { geometry: geo, basePositions: base };
  }, [pageW, pageH]);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F5EFE2',
        roughness: 0.88,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    if (!active || !meshRef.current) return;
    const t = direction === 'next' ? progress : 1 - progress;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;

    // Curve parameter peaks at mid-turn (t = 0.5)
    const arch = Math.sin(t * Math.PI);
    const baseAngle = t * Math.PI * 0.92;

    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const bz = basePositions[i * 3 + 2];
      const u = bx / pageW; // 0 at spine, 1 at outer edge

      // Progressive delay so outer edge trails slightly behind spine
      const localAngle = Math.max(0, Math.min(Math.PI * 0.94, baseAngle - arch * 0.35 * u));
      const r = bx;
      const x = Math.cos(localAngle) * r;
      const y = Math.sin(localAngle) * r + Math.sin(u * Math.PI) * arch * 0.16;

      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = bz;
    }

    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  if (!active || progress <= 0.005 || progress >= 0.995) {
    return null;
  }

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={[0, pageThickness + 0.02, 0]}
      castShadow
    />
  );
}
