import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CollectedStamp, Destination, UserProfile } from '../../types/paskal';
import {
  renderIdentityPageCanvas,
  renderStampPageCanvas,
} from '../../utils/proceduralTextures';
import { useBrandFontReady } from '../../hooks/useBrandFontReady';

interface PassportPagesProps {
  spreadIndex: number; // 0, 1, 2
  openAmount: number;
  profile: UserProfile;
  destinations: Destination[];
  collectedStamps: CollectedStamp[];
  bookWidth: number;
  bookHeight: number;
  pageThickness: number;
}

export function PassportPages({
  spreadIndex,
  openAmount,
  profile,
  destinations,
  collectedStamps,
  bookWidth,
  bookHeight,
  pageThickness,
}: PassportPagesProps) {
  const pageW = bookWidth - 0.08;
  const pageH = bookHeight - 0.08;
  const brandFontReady = useBrandFontReady();

  // Build left & right textures based on current spread
  const { leftTexture, rightTexture } = useMemo(() => {
    let leftCanvas: HTMLCanvasElement;
    let rightCanvas: HTMLCanvasElement;

    if (spreadIndex === 0) {
      leftCanvas = renderIdentityPageCanvas(profile, collectedStamps.length, destinations.length);
      rightCanvas = renderStampPageCanvas(2, false, destinations.slice(0, 2), collectedStamps);
    } else if (spreadIndex === 1) {
      leftCanvas = renderStampPageCanvas(3, true, destinations.slice(2, 4), collectedStamps);
      rightCanvas = renderStampPageCanvas(4, false, destinations.slice(4, 6), collectedStamps);
    } else {
      leftCanvas = renderStampPageCanvas(5, true, destinations.slice(6, 8), collectedStamps);
      rightCanvas = renderStampPageCanvas(6, false, destinations.slice(8, 10), collectedStamps);
    }

    const lTex = new THREE.CanvasTexture(leftCanvas);
    lTex.colorSpace = THREE.SRGBColorSpace;
    lTex.anisotropy = 16;
    lTex.minFilter = THREE.LinearMipmapLinearFilter;
    lTex.magFilter = THREE.LinearFilter;
    lTex.needsUpdate = true;

    const rTex = new THREE.CanvasTexture(rightCanvas);
    rTex.colorSpace = THREE.SRGBColorSpace;
    rTex.anisotropy = 16;
    rTex.minFilter = THREE.LinearMipmapLinearFilter;
    rTex.magFilter = THREE.LinearFilter;
    rTex.needsUpdate = true;

    return { leftTexture: lTex, rightTexture: rTex };
  }, [spreadIndex, profile, destinations, collectedStamps, brandFontReady]);

  useEffect(() => {
    return () => {
      leftTexture.dispose();
      rightTexture.dispose();
    };
  }, [leftTexture, rightTexture]);

  const paperBlockMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E6DBC5',
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.25,
      }),
    []
  );

  const leftPageMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: leftTexture,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.22,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    [leftTexture]
  );

  const rightPageMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: rightTexture,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.22,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    [rightTexture]
  );

  useEffect(() => {
    return () => {
      paperBlockMat.dispose();
      leftPageMat.dispose();
      rightPageMat.dispose();
    };
  }, [paperBlockMat, leftPageMat, rightPageMat]);

  // Split paper thickness proportionally between left and right stacks when open
  const leftThickness = Math.max(0.02, pageThickness * (0.25 + spreadIndex * 0.25));
  const rightThickness = Math.max(0.02, pageThickness * (0.95 - spreadIndex * 0.25));

  // Left page stack unfolds with the front cover and settles neatly above the open front cover
  const leftOpenFactor = Math.max(0, (openAmount - 0.12) / 0.88);
  const leftHingeAngle = -leftOpenFactor * Math.PI * 0.92;
  const leftPivotY = 0.015 + leftOpenFactor * 0.055;

  return (
    <group>
      {/* Right Paper Block */}
      <group position={[bookWidth / 2 - 0.02, rightThickness / 2 + 0.004, 0]}>
        <mesh castShadow receiveShadow material={paperBlockMat}>
          <boxGeometry args={[pageW, rightThickness, pageH]} />
        </mesh>
        {/* Top surface of right page */}
        <mesh
          position={[0, rightThickness / 2 + 0.003, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          material={rightPageMat}
        >
          <planeGeometry args={[pageW, pageH]} />
        </mesh>
      </group>

      {/* Left Paper Stack (unfolds when cover opens) */}
      <group
        position={[0, leftPivotY, 0]}
        rotation={[0, 0, -leftHingeAngle]}
        visible={openAmount > 0.08}
      >
        <group position={[bookWidth / 2 - 0.02, leftThickness / 2, 0]}>
          <mesh castShadow receiveShadow material={paperBlockMat}>
            <boxGeometry args={[pageW, leftThickness, pageH]} />
          </mesh>
          {/* Underside becomes top when flipped open (~166 deg) */}
          <mesh
            position={[0, -leftThickness / 2 - 0.003, 0]}
            rotation={[Math.PI / 2, 0, Math.PI]}
            receiveShadow
            material={leftPageMat}
          >
            <planeGeometry args={[pageW, pageH]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
