import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createBackLeatherTexture,
  createEndpaperTexture,
  createLeatherCoverTextures,
} from '../../utils/proceduralTextures';
import { useBrandFontReady } from '../../hooks/useBrandFontReady';

interface PassportCoverProps {
  openAmount: number; // 0 = closed, 1 = open flat
  onToggleOpen: () => void;
  bookWidth: number;
  bookHeight: number;
  pageThickness: number;
}

export function PassportCover({
  openAmount,
  onToggleOpen,
  bookWidth,
  bookHeight,
  pageThickness,
}: PassportCoverProps) {
  const coverThickness = 0.042;
  const spineRadius = pageThickness * 0.56 + coverThickness;
  const brandFontReady = useBrandFontReady();

  const { frontMap, frontBump, backMap, endpaperMap } = useMemo(() => {
    const front = createLeatherCoverTextures();
    return {
      frontMap: front.map,
      frontBump: front.bumpMap,
      backMap: createBackLeatherTexture(),
      endpaperMap: createEndpaperTexture(),
    };
  }, [brandFontReady]);

  useEffect(() => {
    return () => {
      frontMap.dispose();
      frontBump.dispose();
      backMap.dispose();
      endpaperMap.dispose();
    };
  }, [frontMap, frontBump, backMap, endpaperMap]);

  const frontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: frontMap,
        bumpMap: frontBump,
        bumpScale: 0.015,
        roughness: 0.68,
        metalness: 0.08,
      }),
    [frontMap, frontBump]
  );

  const leatherSideMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#111D30',
        roughness: 0.78,
        metalness: 0.04,
      }),
    []
  );

  const backMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: backMap,
        bumpMap: frontBump,
        bumpScale: 0.012,
        roughness: 0.72,
        metalness: 0.06,
      }),
    [backMap, frontBump]
  );

  const endpaperMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: endpaperMap,
        roughness: 0.9,
        metalness: 0.0,
        envMapIntensity: 0.25,
      }),
    [endpaperMap]
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#DECFA8',
        roughness: 0.36,
        metalness: 0.78,
      }),
    []
  );

  useEffect(() => {
    return () => {
      frontMat.dispose();
      leatherSideMat.dispose();
      backMat.dispose();
      endpaperMat.dispose();
      brassMat.dispose();
    };
  }, [frontMat, leatherSideMat, backMat, endpaperMat, brassMat]);

  // Hinge rotation: 0 when closed, -Math.PI * 0.94 when open
  const hingeAngle = -openAmount * Math.PI * 0.94;
  // When closed, front cover rests atop the page block; as it opens, spine settles down so left pages rest above the inside cover
  const closedFrontY = pageThickness + coverThickness / 2 + 0.008;
  const openFrontY = -coverThickness / 2 - 0.01;
  const frontY = THREE.MathUtils.lerp(closedFrontY, openFrontY, Math.min(1, openAmount * 1.4));
  const backY = -coverThickness / 2 - 0.004;

  return (
    <group>
      {/* Back Cover (stationary base) */}
      <group position={[bookWidth / 2, backY, 0]}>
        <mesh castShadow receiveShadow material={[leatherSideMat, leatherSideMat, leatherSideMat, backMat, leatherSideMat, leatherSideMat]}>
          <boxGeometry args={[bookWidth, coverThickness, bookHeight]} />
        </mesh>
        {/* Inside Back Endpaper */}
        <mesh position={[0, coverThickness / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={endpaperMat}>
          <planeGeometry args={[bookWidth - 0.04, bookHeight - 0.04]} />
        </mesh>
        {/* Brass Corner Tips (Back Cover) */}
        <mesh position={[bookWidth / 2 - 0.08, 0, -bookHeight / 2 + 0.08]} material={brassMat}>
          <boxGeometry args={[0.17, coverThickness + 0.012, 0.17]} />
        </mesh>
        <mesh position={[bookWidth / 2 - 0.08, 0, bookHeight / 2 - 0.08]} material={brassMat}>
          <boxGeometry args={[0.17, coverThickness + 0.012, 0.17]} />
        </mesh>
      </group>

      {/* Rounded Leather Spine */}
      <mesh
        position={[-0.015, pageThickness / 2, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
        material={leatherSideMat}
      >
        <cylinderGeometry args={[spineRadius, spineRadius, bookHeight + 0.01, 20, 1, false, Math.PI / 2, Math.PI]} />
      </mesh>

      {/* Gold Spine Bands */}
      {[-bookHeight * 0.34, 0, bookHeight * 0.34].map((zPos, i) => (
        <mesh
          key={i}
          position={[-0.02, pageThickness / 2, zPos]}
          rotation={[Math.PI / 2, 0, 0]}
          material={brassMat}
        >
          <cylinderGeometry args={[spineRadius + 0.004, spineRadius + 0.004, 0.025, 16, 1, false, Math.PI * 0.65, Math.PI * 0.7]} />
        </mesh>
      ))}

      {/* Front Cover Hinge Group (pivots at x = 0 spine) */}
      <group position={[0, frontY, 0]} rotation={[0, 0, -hingeAngle]}>
        <group
          position={[bookWidth / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onToggleOpen();
          }}
        >
          {/* Leather Front Board */}
          <mesh
            castShadow
            receiveShadow
            material={[
              leatherSideMat,
              leatherSideMat,
              frontMat, // +Y top face when closed
              leatherSideMat,
              leatherSideMat,
              leatherSideMat,
            ]}
          >
            <boxGeometry args={[bookWidth, coverThickness, bookHeight]} />
          </mesh>

          {/* Inside Front Endpaper (visible when open) */}
          <mesh
            position={[0, -coverThickness / 2 - 0.003, 0]}
            rotation={[Math.PI / 2, 0, Math.PI]}
            receiveShadow
            material={endpaperMat}
          >
            <planeGeometry args={[bookWidth - 0.05, bookHeight - 0.05]} />
          </mesh>

          {/* Embossed Brass Corner Protectors */}
          <mesh position={[bookWidth / 2 - 0.08, 0.002, -bookHeight / 2 + 0.08]} material={brassMat}>
            <boxGeometry args={[0.17, coverThickness + 0.014, 0.17]} />
          </mesh>
          <mesh position={[bookWidth / 2 - 0.08, 0.002, bookHeight / 2 - 0.08]} material={brassMat}>
            <boxGeometry args={[0.17, coverThickness + 0.014, 0.17]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
