import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Achievement, CollectedStamp, Destination } from '../../types/paskal';
import { isSoftwareWebGL, isWebGLAvailable } from '../../utils/webgl';
import {
  InkCheckNibIcon,
  InkCloseMarkIcon,
  InkPassportIcon,
  InkRibbonMedalIcon,
} from '../InkIcons';
import { StudioEnvironment } from '../Passport/StudioEnvironment';
import { PassportStamp } from '../Passport/PassportStamp';
import { StampModel } from './StampModel';
import { StampImpression } from './StampImpression';

interface StampAnimationProps {
  destination: Destination;
  stamp: CollectedStamp;
  unlockedAchievements: Achievement[];
  reduceMotion: boolean;
  onGoToPassport: () => void;
  onClose: () => void;
}

interface InnerStageProps {
  destination: Destination;
  stamp: CollectedStamp;
  reduceMotion: boolean;
  isSoftwareGl: boolean;
  onComplete: () => void;
}

function StampingStage({
  destination,
  stamp,
  reduceMotion,
  isSoftwareGl,
  onComplete,
}: InnerStageProps) {
  const { invalidate } = useThree();
  const stampGroupRef = useRef<THREE.Group>(null);
  const pageGroupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const [inkProgress, setInkProgress] = useState(reduceMotion ? 1 : 0);

  const pageMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F5EFE2',
        roughness: 0.9,
        metalness: 0.0,
      }),
    []
  );

  const contactShadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(42, 26, 18, 0.55)');
    grad.addColorStop(0.65, 'rgba(42, 26, 18, 0.22)');
    grad.addColorStop(1, 'rgba(42, 26, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  const contactShadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
    [contactShadowTex]
  );

  useEffect(() => {
    return () => {
      pageMat.dispose();
      contactShadowTex.dispose();
      contactShadowMat.dispose();
    };
  }, [pageMat, contactShadowTex, contactShadowMat]);

  useEffect(() => {
    if (reduceMotion) {
      completedRef.current = true;
      onComplete();
      invalidate();
      return;
    }

    if (isSoftwareGl) {
      const timer = window.setInterval(() => {
        if (!completedRef.current && document.visibilityState === 'visible') {
          invalidate();
        }
      }, 65);
      return () => window.clearInterval(timer);
    }
  }, [reduceMotion, isSoftwareGl, invalidate, onComplete]);

  useFrame((_, delta) => {
    if (reduceMotion) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (completedRef.current) return;

    // Total sequence ~ 1.6s
    const dt = Math.min(delta, 0.06);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    let stampY = 1.45;
    let stampRotZ = 0.08;
    let stampRotX = -0.06;
    let pageCompression = 0;
    let shadowScale = 0.7;
    let shadowOpacity = 0.2;
    let nextInk = 0;

    if (t < 0.45) {
      // Phase 1-2: Stamp descends swiftly toward page
      const p = t / 0.45;
      const eased = p * p * (3 - 2 * p);
      stampY = THREE.MathUtils.lerp(1.75, 0.04, eased);
      stampRotZ = THREE.MathUtils.lerp(0.14, 0.0, eased);
      stampRotX = THREE.MathUtils.lerp(-0.1, 0.0, eased);
      shadowScale = THREE.MathUtils.lerp(0.65, 1.02, eased);
      shadowOpacity = THREE.MathUtils.lerp(0.15, 0.75, eased);
    } else if (t < 0.78) {
      // Phase 3-4: Firm press into paper + ink impression blooms
      const p = (t - 0.45) / 0.33;
      const pressDepth = Math.sin(p * Math.PI) * 0.04;
      stampY = 0.01 - pressDepth;
      stampRotZ = 0;
      stampRotX = 0;
      pageCompression = -pressDepth * 0.8;
      shadowScale = 1.08;
      shadowOpacity = 0.8;
      nextInk = Math.min(1, p * 1.35);
    } else if (t < 1.5) {
      // Phase 5-6: Stamp lifts with natural bounce to showcase handle & ink together
      const p = (t - 0.78) / 0.72;
      const lift = 1 - Math.pow(1 - p, 2.2);
      const bounce = Math.sin(p * Math.PI * 2.2) * (1 - p) * 0.1;
      stampY = THREE.MathUtils.lerp(0.02, 1.25, lift) + bounce;
      stampRotZ = THREE.MathUtils.lerp(0, -0.14, lift);
      stampRotX = THREE.MathUtils.lerp(0, 0.1, lift);
      shadowScale = THREE.MathUtils.lerp(1.0, 0.6, lift);
      shadowOpacity = THREE.MathUtils.lerp(0.6, 0.12, lift);
      nextInk = 1;
    } else {
      stampY = 1.25;
      stampRotZ = -0.14;
      stampRotX = 0.1;
      nextInk = 1;
      completedRef.current = true;
      onComplete();
    }

    if (stampGroupRef.current) {
      stampGroupRef.current.position.y = stampY;
      stampGroupRef.current.rotation.z = stampRotZ;
      stampGroupRef.current.rotation.x = stampRotX;
    }
    if (pageGroupRef.current) {
      pageGroupRef.current.position.y = pageCompression;
    }
    if (shadowRef.current) {
      shadowRef.current.scale.set(shadowScale, shadowScale, 1);
      contactShadowMat.opacity = shadowOpacity;
    }
    if (nextInk !== inkProgress) {
      setInkProgress(nextInk);
    }

    if (!isSoftwareGl && !completedRef.current) {
      invalidate();
    }
  });

  return (
    <>
      <group ref={pageGroupRef}>
        {/* Close-up parchment passport sheet */}
        <mesh position={[0, -0.05, 0]} receiveShadow material={pageMat}>
          <boxGeometry args={[3.4, 0.1, 2.6]} />
        </mesh>

        {/* Registration border line on paper */}
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.74, 0.76, 48]} />
          <meshBasicMaterial color="#16263D" transparent opacity={0.18} />
        </mesh>

        <StampImpression destination={destination} stamp={stamp} progress={inkProgress} />

        {/* Contact shadow under stamp */}
        <mesh
          ref={shadowRef}
          position={[0, 0.015, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={contactShadowMat}
        >
          <circleGeometry args={[0.75, 32]} />
        </mesh>
      </group>

      {/* Wooden Rubber Stamp */}
      <group
        ref={stampGroupRef}
        position={[0, reduceMotion ? 1.25 : 1.75, 0]}
        rotation={[reduceMotion ? 0.1 : 0, (stamp.rotationDeg * Math.PI) / 180, reduceMotion ? -0.14 : 0]}
      >
        <StampModel inkColor={destination.stampConfig.color} />
      </group>
    </>
  );
}

export function StampAnimation({
  destination,
  stamp,
  unlockedAchievements,
  reduceMotion,
  onGoToPassport,
  onClose,
}: StampAnimationProps) {
  const [done, setDone] = useState(reduceMotion);
  const [webglOk] = useState(() => isWebGLAvailable());
  const [softwareGl] = useState(() => isSoftwareWebGL());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stamp-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1A2A]/75 p-4"
    >
      <div className="paper-sheet w-full max-w-lg overflow-hidden border border-[#1E324F]/35 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1E324F]/20 px-5 py-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E2A2B]">
              Pengesahan Kunjungan · {destination.area}
            </p>
            <h2 id="stamp-dialog-title" className="mt-0.5 font-brand text-xl font-semibold text-[#0F1A2A]">
              {destination.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela cap"
            className="flex h-10 w-10 items-center justify-center border border-[#1E324F]/20 text-[#1E324F] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B]"
          >
            <InkCloseMarkIcon className="h-4 w-4" />
          </button>
        </div>

        {/* 3D Stamping Stage */}
        <div className="relative h-72 w-full bg-[#EAE0CC]">
          {webglOk ? (
            <Canvas
              shadows={!softwareGl}
              dpr={softwareGl ? 1 : [1, 2]}
              frameloop="demand"
              camera={{ position: [0.55, 2.55, 4.05], fov: 40 }}
              gl={{ antialias: !softwareGl, powerPreference: 'high-performance' }}
            >
              <color attach="background" args={['#EAE0CC']} />
              <StudioEnvironment enableShadows={!softwareGl} />
              <StampingStage
                destination={destination}
                stamp={stamp}
                reduceMotion={reduceMotion}
                isSoftwareGl={softwareGl}
                onComplete={() => setDone(true)}
              />
            </Canvas>
          ) : (
            <div className="flex h-full items-center justify-center">
              <PassportStamp destination={destination} collected={stamp} size={180} />
            </div>
          )}

          {done && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 -rotate-1 border border-[#9E2A2B] bg-[#F4ECDC] px-3.5 py-1 shadow-sm">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9E2A2B] whitespace-nowrap">
                <InkCheckNibIcon className="h-3.5 w-3.5" />
                Cap Berhasil Diterapkan
              </span>
            </div>
          )}
        </div>

        {/* Result & Unlocked Achievements */}
        <div className="space-y-4 p-5">
          <p className="text-sm leading-relaxed text-[#1E324F]">
            Kunjungan Anda ke <strong className="text-[#0F1A2A]">{destination.name}</strong> telah
            dicatat pada lembar paspor dan catatan perjalanan.
          </p>

          {unlockedAchievements.length > 0 && (
            <div className="border border-dashed border-[#1E324F]/35 bg-[#EAE0CC]/75 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
                <InkRibbonMedalIcon className="h-4 w-4" />
                Lencana Baru Terbuka
              </div>
              <ul className="mt-2 space-y-1">
                {unlockedAchievements.map((ach) => (
                  <li key={ach.id} className="text-sm font-medium text-[#0F1A2A]">
                    {ach.title} — <span className="text-[#1E324F]">{ach.milestoneLabel}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E324F]/20 pt-3">
            <button
              type="button"
              onClick={onGoToPassport}
              className="inline-flex min-h-[44px] items-center gap-2 border-2 border-[#9E2A2B] bg-[#9E2A2B] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#F4ECDC] transition-colors hover:bg-[#7A1F20]"
            >
              <InkPassportIcon className="h-4 w-4" />
              Lihat di Paspor 3D
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center border border-[#1E324F]/35 bg-[#F4ECDC] px-4 py-2 text-xs font-semibold text-[#0F1A2A] transition-colors hover:border-[#0F1A2A]"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
