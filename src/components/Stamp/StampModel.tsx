import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface StampModelProps {
  inkColor: 'red' | 'navy';
}

function createWoodGrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6A3E26';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    const shade = Math.sin(y * 0.16) * 14 + Math.cos(y * 0.05) * 8;
    ctx.fillStyle = `rgb(${106 + shade}, ${62 + shade * 0.6}, ${38 + shade * 0.4})`;
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Composite 6-part 3D wooden rubber stamp:
 * 1. Turned mahogany handle (LatheGeometry)
 * 2. Top brass cap finial
 * 3. Brushed brass ferrule collar
 * 4. Beveled hardwood mount block
 * 5. Foam cushion pad
 * 6. Vulcanized rubber die with ink tint
 */
export function StampModel({ inkColor }: StampModelProps) {
  const woodMap = useMemo(() => createWoodGrainTexture(), []);

  const handleGeometry = useMemo(() => {
    const points = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.0),
      new THREE.Vector2(0.22, 0.08),
      new THREE.Vector2(0.14, 0.25),
      new THREE.Vector2(0.12, 0.55),
      new THREE.Vector2(0.18, 0.85),
      new THREE.Vector2(0.29, 1.12),
      new THREE.Vector2(0.28, 1.28),
      new THREE.Vector2(0.16, 1.38),
      new THREE.Vector2(0.0, 1.4),
    ];
    return new THREE.LatheGeometry(points, 28);
  }, []);

  const woodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: woodMap,
        roughness: 0.48,
        metalness: 0.05,
      }),
    [woodMap]
  );

  const darkWoodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3D2214',
        roughness: 0.58,
        metalness: 0.04,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#DECFA8',
        roughness: 0.28,
        metalness: 0.72,
      }),
    []
  );

  const cushionMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0F1A2A',
        roughness: 0.9,
        metalness: 0.0,
      }),
    []
  );

  const rubberDieMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: inkColor === 'red' ? '#9E2A2B' : '#1E324F',
        roughness: 0.72,
        metalness: 0.02,
      }),
    [inkColor]
  );

  useEffect(() => {
    return () => {
      woodMap.dispose();
      handleGeometry.dispose();
      woodMat.dispose();
      darkWoodMat.dispose();
      brassMat.dispose();
      cushionMat.dispose();
      rubberDieMat.dispose();
    };
  }, [woodMap, handleGeometry, woodMat, darkWoodMat, brassMat, cushionMat, rubberDieMat]);

  return (
    <group>
      {/* 6. Vulcanized Rubber Die (bottom face touches y=0) */}
      <mesh position={[0, 0.025, 0]} castShadow material={rubberDieMat}>
        <cylinderGeometry args={[0.58, 0.59, 0.05, 32]} />
      </mesh>

      {/* 5. Foam Cushion Layer */}
      <mesh position={[0, 0.075, 0]} castShadow material={cushionMat}>
        <cylinderGeometry args={[0.61, 0.61, 0.05, 32]} />
      </mesh>

      {/* 4. Beveled Hardwood Mount Base */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow material={darkWoodMat}>
        <cylinderGeometry args={[0.56, 0.64, 0.12, 32]} />
      </mesh>

      {/* 3. Brass Ferrule Collar */}
      <mesh position={[0, 0.24, 0]} castShadow material={brassMat}>
        <cylinderGeometry args={[0.25, 0.28, 0.06, 28]} />
      </mesh>

      {/* 1. Turned Mahogany Handle */}
      <mesh position={[0, 0.26, 0]} geometry={handleGeometry} castShadow receiveShadow material={woodMat} />

      {/* 2. Brass Top Finial Cap */}
      <mesh position={[0, 1.66, 0]} material={brassMat}>
        <cylinderGeometry args={[0.11, 0.13, 0.03, 24]} />
      </mesh>
    </group>
  );
}
