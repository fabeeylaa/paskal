import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BadgeTier } from '../../types/paskal';

interface MedalModelProps {
  tier: BadgeTier;
  unlocked: boolean;
  isPlaque?: boolean;
}

const TIER_COLORS: Record<BadgeTier, { metal: string; accent: string }> = {
  bronze: { metal: '#9E2A2B', accent: '#0F1A2A' },
  silver: { metal: '#DCD0B8', accent: '#1E324F' },
  gold: { metal: '#EADCC2', accent: '#9E2A2B' },
  heritage: { metal: '#1E324F', accent: '#F4ECDC' },
};

/**
 * Composite 5-part 3D Medal or Heritage Plaque built from basic Three.js geometries.
 */
export function MedalModel({ tier, unlocked, isPlaque = false }: MedalModelProps) {
  const palette = TIER_COLORS[tier];

  const primaryMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: unlocked ? palette.metal : '#8C8476',
        roughness: unlocked ? 0.34 : 0.88,
        metalness: unlocked ? 0.72 : 0.12,
        transparent: !unlocked,
        opacity: unlocked ? 1 : 0.5,
      }),
    [unlocked, palette.metal]
  );

  const rimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: unlocked ? palette.accent : '#5B564E',
        roughness: unlocked ? 0.4 : 0.9,
        metalness: unlocked ? 0.6 : 0.1,
        transparent: !unlocked,
        opacity: unlocked ? 1 : 0.55,
      }),
    [unlocked, palette.accent]
  );

  const ribbonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: unlocked ? (tier === 'heritage' ? '#1E324F' : '#9E2A2B') : '#686259',
        roughness: 0.78,
        metalness: 0.02,
        transparent: !unlocked,
        opacity: unlocked ? 1 : 0.45,
      }),
    [unlocked, tier]
  );

  useEffect(() => {
    return () => {
      primaryMat.dispose();
      rimMat.dispose();
      ribbonMat.dispose();
    };
  }, [primaryMat, rimMat, ribbonMat]);

  const sides = isPlaque ? 8 : 40;

  return (
    <group position={[0, -0.18, 0]}>
      {/* Main Coin / Plaque Disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={primaryMat}>
        <cylinderGeometry args={[0.78, 0.78, 0.12, sides]} />
      </mesh>

      {/* Raised Outer Rim */}
      {isPlaque ? (
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]} material={rimMat}>
          <cylinderGeometry args={[0.64, 0.64, 0.06, 8]} />
        </mesh>
      ) : (
        <mesh position={[0, 0, 0.06]} material={rimMat}>
          <torusGeometry args={[0.68, 0.055, 16, 40]} />
        </mesh>
      )}

      {/* Center Embossed Star / Compass Medallion */}
      <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]} position={[0, 0, 0.075]} material={rimMat}>
        <cylinderGeometry args={[0.28, 0.32, 0.06, 4]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.085]} material={primaryMat}>
        <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
      </mesh>

      {/* Top Jump Ring */}
      <mesh position={[0, 0.84, 0]} material={rimMat}>
        <torusGeometry args={[0.11, 0.028, 12, 24]} />
      </mesh>

      {/* Ribbon Clasp & Drape */}
      <mesh position={[0, 1.04, 0]} material={ribbonMat}>
        <boxGeometry args={[0.42, 0.34, 0.06]} />
      </mesh>
    </group>
  );
}
