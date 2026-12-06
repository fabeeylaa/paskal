import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Achievement } from '../../types/paskal';
import { isSoftwareWebGL, isWebGLAvailable } from '../../utils/webgl';
import { InkPadlockIcon, InkRibbonMedalIcon } from '../InkIcons';
import { StudioEnvironment } from '../Passport/StudioEnvironment';
import { MedalModel } from './MedalModel';
import { TrophyModel } from './TrophyModel';

interface BadgeSceneProps {
  achievement: Achievement;
  unlocked: boolean;
  reduceMotion: boolean;
}

function RotatingBadge({
  achievement,
  unlocked,
  reduceMotion,
  isSoftwareGl,
}: BadgeSceneProps & { isSoftwareGl: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const { invalidate } = useThree();
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    invalidate();
  }, [achievement.id, unlocked, hovered, invalidate]);

  // Gently oscillate only on GPU or on demand
  useEffect(() => {
    if (reduceMotion || isSoftwareGl) return;
    let raf = 0;
    const step = () => {
      if (document.visibilityState === 'visible') {
        invalidate();
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion, isSoftwareGl, invalidate]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (!reduceMotion && !isSoftwareGl) {
      groupRef.current.rotation.y += Math.min(delta, 0.05) * (hovered ? 0.9 : 0.38);
    }
    const targetScale = hovered ? 1.07 : 1.0;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.15)
    );
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {achievement.modelType === 'trophy' ? (
        <TrophyModel tier={achievement.tier} unlocked={unlocked} />
      ) : (
        <MedalModel
          tier={achievement.tier}
          unlocked={unlocked}
          isPlaque={achievement.modelType === 'plaque'}
        />
      )}
    </group>
  );
}

export function BadgeScene({ achievement, unlocked, reduceMotion }: BadgeSceneProps) {
  const [webglOk] = useState(() => isWebGLAvailable());
  const [softwareGl] = useState(() => isSoftwareWebGL());
  const [contextLost, setContextLost] = useState(false);

  if (!webglOk || contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#EAE0CC] p-6 text-center">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full border-2 ${
            unlocked
              ? 'border-[#9E2A2B] bg-[#1E324F] text-[#F4ECDC]'
              : 'border-[#1E324F]/30 bg-[#F4ECDC] text-[#1E324F]/60'
          }`}
        >
          {unlocked ? (
            <InkRibbonMedalIcon className="h-10 w-10" />
          ) : (
            <InkPadlockIcon className="h-8 w-8" />
          )}
        </div>
        <p className="mt-3 font-brand text-lg font-semibold text-[#0F1A2A]">
          {achievement.title}
        </p>
      </div>
    );
  }

  return (
    <div data-testid="badge-3d-canvas" className="relative h-full w-full touch-none">
      <Canvas
        shadows={!softwareGl}
        dpr={softwareGl ? 1 : [1, 2]}
        frameloop="demand"
        camera={{ position: [0.45, 0.35, 3.55], fov: 38 }}
        gl={{ antialias: !softwareGl, powerPreference: 'high-performance', alpha: true }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <StudioEnvironment enableShadows={!softwareGl} />
        <RotatingBadge
          achievement={achievement}
          unlocked={unlocked}
          reduceMotion={reduceMotion}
          isSoftwareGl={softwareGl}
        />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableDamping={!softwareGl}
          dampingFactor={0.08}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.68}
        />
      </Canvas>
    </div>
  );
}
