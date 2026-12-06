import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { BadgeTier } from '../../types/paskal';

interface TrophyModelProps {
  tier: BadgeTier;
  unlocked: boolean;
}

/**
 * Composite 6-part 3D Trophy built with LatheGeometry chalice, handles, stem, and walnut plinth.
 */
export function TrophyModel({ tier, unlocked }: TrophyModelProps) {
  const cupGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.14, 0.12),
      new THREE.Vector2(0.1, 0.32),
      new THREE.Vector2(0.22, 0.44),
      new THREE.Vector2(0.42, 0.72),
      new THREE.Vector2(0.46, 0.96),
      new THREE.Vector2(0.42, 0.96),
      new THREE.Vector2(0.36, 0.72),
      new THREE.Vector2(0.0, 0.48),
    ];
    return new THREE.LatheGeometry(pts, 28);
  }, []);

  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: unlocked ? (tier === 'gold' ? '#E6D6B8' : '#9E2A2B') : '#8C8476',
        roughness: unlocked ? 0.28 : 0.85,
        metalness: unlocked ? 0.82 : 0.15,
        transparent: !unlocked,
        opacity: unlocked ? 1 : 0.5,
      }),
    [unlocked, tier]
  );

  const plinthMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: unlocked ? '#0F1A2A' : '#5B564E',
        roughness: 0.65,
        metalness: 0.05,
        transparent: !unlocked,
        opacity: unlocked ? 1 : 0.55,
      }),
    [unlocked]
  );

  const plaqueMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: unlocked ? '#F4ECDC' : '#7D766A',
        roughness: 0.35,
        metalness: 0.55,
        transparent: !unlocked,
        opacity: unlocked ? 1 : 0.5,
      }),
    [unlocked]
  );

  useEffect(() => {
    return () => {
      cupGeo.dispose();
      metalMat.dispose();
      plinthMat.dispose();
      plaqueMat.dispose();
    };
  }, [cupGeo, metalMat, plinthMat, plaqueMat]);

  return (
    <group position={[0, -0.62, 0]}>
      {/* Stepped Walnut Base Plinth */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow material={plinthMat}>
        <boxGeometry args={[0.76, 0.2, 0.76]} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow material={plinthMat}>
        <boxGeometry args={[0.6, 0.08, 0.6]} />
      </mesh>

      {/* Brass Nameplate on front */}
      <mesh position={[0, 0.1, 0.385]} material={plaqueMat}>
        <boxGeometry args={[0.46, 0.1, 0.02]} />
      </mesh>

      {/* Lathe Chalice Cup */}
      <mesh position={[0, 0.28, 0]} geometry={cupGeo} castShadow receiveShadow material={metalMat} />

      {/* Left & Right Trophy Handles */}
      <mesh position={[-0.44, 0.98, 0]} rotation={[0, 0, Math.PI * 0.15]} material={metalMat}>
        <torusGeometry args={[0.17, 0.032, 12, 24, Math.PI * 1.15]} />
      </mesh>
      <mesh position={[0.44, 0.98, 0]} rotation={[0, Math.PI, Math.PI * 0.15]} material={metalMat}>
        <torusGeometry args={[0.17, 0.032, 12, 24, Math.PI * 1.15]} />
      </mesh>
    </group>
  );
}
