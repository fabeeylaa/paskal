import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CollectedStamp, Destination, UserProfile } from '../../types/paskal';
import { isSoftwareWebGL, isWebGLAvailable } from '../../utils/webgl';
import { PASSPORT_TOTAL_SPREADS } from '../../utils/stampHelpers';
import { StudioEnvironment } from './StudioEnvironment';
import { PassportCover } from './PassportCover';
import { PassportPages } from './PassportPages';
import { PageTurn } from './PageTurn';
import { PassportStamp } from './PassportStamp';
import { useBrandFontReady } from '../../hooks/useBrandFontReady';

interface PassportSceneProps {
  isOpen: boolean;
  spreadIndex: number;
  onToggleOpen: () => void;
  onChangeSpread: (nextIndex: number) => void;
  profile: UserProfile;
  destinations: Destination[];
  collectedStamps: CollectedStamp[];
  reduceMotion: boolean;
}

const BOOK_WIDTH = 2.0;
const BOOK_HEIGHT = 2.75;
const PAGE_THICKNESS = 0.16;

interface InnerBookProps extends PassportSceneProps {
  pointerTiltRef: React.MutableRefObject<{ x: number; y: number }>;
  isSoftwareGl: boolean;
  onAnimatingChange?: (animating: boolean) => void;
}

function InteractiveBook({
  isOpen,
  spreadIndex,
  onToggleOpen,
  profile,
  destinations,
  collectedStamps,
  reduceMotion,
  pointerTiltRef,
  isSoftwareGl,
}: InnerBookProps) {
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const openAmountRef = useRef(isOpen ? 1 : 0);
  const [openAmount, setOpenAmount] = useState(isOpen ? 1 : 0);

  const prevSpreadRef = useRef(spreadIndex);
  const [turningState, setTurningState] = useState<{
    active: boolean;
    direction: 'next' | 'prev';
    progress: number;
  }>({ active: false, direction: 'next', progress: 0 });
  const turnProgressRef = useRef(0);

  // Trigger page-turn animation when spreadIndex changes while open
  useEffect(() => {
    if (prevSpreadRef.current !== spreadIndex && isOpen) {
      const dir = spreadIndex > prevSpreadRef.current ? 'next' : 'prev';
      prevSpreadRef.current = spreadIndex;
      if (reduceMotion) {
        setTurningState({ active: false, direction: dir, progress: 0 });
      } else {
        turnProgressRef.current = 0.01;
        setTurningState({ active: true, direction: dir, progress: 0.01 });
        invalidate();
      }
    } else {
      prevSpreadRef.current = spreadIndex;
    }
  }, [spreadIndex, isOpen, reduceMotion, invalidate]);

  const brandFontReady = useBrandFontReady();

  // Trigger render when open state, fonts, or data updates
  useEffect(() => {
    if (reduceMotion) {
      const target = isOpen ? 1 : 0;
      openAmountRef.current = target;
      setOpenAmount(target);
    }
    invalidate();
  }, [isOpen, spreadIndex, collectedStamps.length, profile.name, reduceMotion, brandFontReady, invalidate]);

  // Software-WebGL paced timer during active transitions
  useEffect(() => {
    if (!isSoftwareGl) return;
    const targetOpen = isOpen ? 1 : 0;
    const needsOpenAnim = Math.abs(openAmountRef.current - targetOpen) > 0.01;
    const needsTurnAnim = turningState.active;
    if (!needsOpenAnim && !needsTurnAnim) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        invalidate();
      }
    }, 65);
    return () => window.clearInterval(timer);
  }, [isSoftwareGl, isOpen, openAmount, turningState.active, invalidate]);

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    const dt = Math.min(delta, 0.08);
    let dirty = false;

    // 1. Hinge open/close damping
    const targetOpen = isOpen ? 1 : 0;
    const diff = targetOpen - openAmountRef.current;
    if (Math.abs(diff) > 0.004) {
      const next = reduceMotion
        ? targetOpen
        : THREE.MathUtils.damp(openAmountRef.current, targetOpen, 6.5, dt);
      openAmountRef.current = next;
      setOpenAmount(next);
      dirty = true;
    } else if (openAmountRef.current !== targetOpen) {
      openAmountRef.current = targetOpen;
      setOpenAmount(targetOpen);
    }

    // 2. Curved page-turn progression
    if (turningState.active) {
      const nextTurn = Math.min(1, turnProgressRef.current + dt * 2.4);
      turnProgressRef.current = nextTurn;
      if (nextTurn >= 1) {
        setTurningState((prev) => ({ ...prev, active: false, progress: 1 }));
      } else {
        setTurningState((prev) => ({ ...prev, progress: nextTurn }));
        dirty = true;
      }
    }

    // 3. Smooth pointer tilt & book centering shift when open
    if (groupRef.current) {
      // Closed book centers at x = -BOOK_WIDTH/2; open book centers near x = 0 (spine at 0)
      const targetX = openAmountRef.current > 0.2 ? 0 : -BOOK_WIDTH / 2;
      const currentX = groupRef.current.position.x;
      if (Math.abs(targetX - currentX) > 0.002) {
        groupRef.current.position.x = reduceMotion
          ? targetX
          : THREE.MathUtils.damp(currentX, targetX, 6, dt);
        dirty = true;
      }

      const tiltX = reduceMotion ? 0 : pointerTiltRef.current.y * 0.14;
      const tiltZ = reduceMotion ? 0 : -pointerTiltRef.current.x * 0.12;
      const targetRotX = (isOpen ? 0.48 : 0.56) + tiltX;
      const targetRotZ = tiltZ;

      if (
        Math.abs(groupRef.current.rotation.x - targetRotX) > 0.002 ||
        Math.abs(groupRef.current.rotation.z - targetRotZ) > 0.002
      ) {
        groupRef.current.rotation.x = THREE.MathUtils.damp(
          groupRef.current.rotation.x,
          targetRotX,
          5.5,
          dt
        );
        groupRef.current.rotation.z = THREE.MathUtils.damp(
          groupRef.current.rotation.z,
          targetRotZ,
          5.5,
          dt
        );
        dirty = true;
      }
    }

    if (dirty && !isSoftwareGl) {
      invalidate();
    }
  });

  return (
    <>
      <group
        ref={groupRef}
        position={[isOpen ? 0 : -BOOK_WIDTH / 2, 0.08, 0.05]}
        rotation={[isOpen ? 0.48 : 0.56, 0, 0]}
        scale={isOpen ? 0.93 : 0.92}
      >
        <PassportCover
          openAmount={openAmount}
          onToggleOpen={onToggleOpen}
          bookWidth={BOOK_WIDTH}
          bookHeight={BOOK_HEIGHT}
          pageThickness={PAGE_THICKNESS}
        />

        <PassportPages
          spreadIndex={spreadIndex}
          openAmount={openAmount}
          profile={profile}
          destinations={destinations}
          collectedStamps={collectedStamps}
          bookWidth={BOOK_WIDTH}
          bookHeight={BOOK_HEIGHT}
          pageThickness={PAGE_THICKNESS}
        />

        <PageTurn
          active={turningState.active}
          direction={turningState.direction}
          progress={turningState.progress}
          bookWidth={BOOK_WIDTH}
          bookHeight={BOOK_HEIGHT}
          pageThickness={PAGE_THICKNESS}
        />
      </group>

      {/* Soft grounded contact shadow disc */}
      <mesh position={[0, -0.85, -0.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
    </>
  );
}

function PassportFallback2D({
  isOpen,
  spreadIndex,
  onToggleOpen,
  profile,
  destinations,
  collectedStamps,
}: PassportSceneProps) {
  const spreadDestinations =
    spreadIndex === 0
      ? destinations.slice(0, 2)
      : spreadIndex === 1
      ? destinations.slice(2, 6)
      : destinations.slice(6, 10);

  if (!isOpen) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <button
          type="button"
          onClick={onToggleOpen}
          className="relative flex h-[380px] w-[276px] flex-col items-center justify-between rounded-r-md border-2 border-[#EADEC7]/55 bg-[#142339] p-7 text-center shadow-xl"
        >
          <div className="text-[10px] tracking-[0.22em] text-[#EADEC7]">REPUBLIK KOTA JAKARTA</div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.28em] text-[#EADEC7]/90">
              PASPOR LOKAL
            </div>
            <div className="mt-1 font-brand text-[29px] font-semibold tracking-[0.04em] text-[#EADEC7]">
              PasKal
            </div>
            <div className="mt-4 mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#EADEC7]">
              <span className="font-brand text-lg font-semibold text-[#EADEC7]">JKT</span>
            </div>
          </div>
          <div>
            <div className="font-brand text-base font-semibold tracking-[0.14em] text-[#EADEC7]">JAKARTA</div>
            <div className="mt-1 font-hand text-base text-[#EADEC7]/85">sentuh untuk membuka</div>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <div className="paper-sheet passport-spread-spine grid w-full max-w-2xl grid-cols-1 gap-4 border-4 border-[#142339] p-5 shadow-xl sm:grid-cols-2">
        {spreadIndex === 0 ? (
          <div className="border-b border-[#1E324F]/25 pb-4 sm:border-r sm:border-b-0 sm:pr-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9E2A2B]">
              Halaman 01 · Identitas
            </div>
            <h3 className="mt-1 font-brand text-xl font-semibold text-[#0F1A2A]">
              {profile.name}
            </h3>
            <p className="text-xs text-[#1E324F]">{profile.passportNumber}</p>
            <p className="mt-2 text-xs text-[#1E324F]">Asal: {profile.originCity}</p>
            <p className="mt-3 font-hand text-2xl text-[#1E324F]">{profile.name}</p>
            <p className="mt-3 font-brand text-2xl font-semibold text-[#9E2A2B] tabular-nums">
              {collectedStamps.length} / {destinations.length} Cap
            </p>
          </div>
        ) : null}

        <div className={`grid grid-cols-2 gap-3 ${spreadIndex === 0 ? '' : 'sm:col-span-2 sm:grid-cols-4'}`}>
          {spreadDestinations.map((dest) => {
            const stamp = collectedStamps.find((s) => s.destinationId === dest.id);
            return (
              <div
                key={dest.id}
                className="flex flex-col items-center justify-center rounded border border-dashed border-[#16263D]/25 bg-[#F7F1E4] p-2 text-center"
              >
                <PassportStamp destination={dest} collected={stamp} size={86} />
                <span className="mt-1 text-[11px] font-medium text-[#16263D]">{dest.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PassportScene(props: PassportSceneProps) {
  const { isOpen, spreadIndex, onToggleOpen, onChangeSpread, reduceMotion } = props;
  const pointerTiltRef = useRef({ x: 0, y: 0 });
  const [contextLost, setContextLost] = useState(false);
  const [webglOk] = useState(() => isWebGLAvailable());
  const [softwareGl] = useState(() => isSoftwareWebGL());
  const invalidateTriggerRef = useRef<(() => void) | null>(null);

  // Keyboard navigation for 3D passport
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement === document.body) {
          e.preventDefault();
          onToggleOpen();
        }
      } else if (e.key === 'ArrowRight' && isOpen) {
        onChangeSpread(Math.min(PASSPORT_TOTAL_SPREADS - 1, spreadIndex + 1));
      } else if (e.key === 'ArrowLeft' && isOpen) {
        onChangeSpread(Math.max(0, spreadIndex - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, spreadIndex, onToggleOpen, onChangeSpread]);

  // Subtle mobile DeviceOrientation tilt support
  useEffect(() => {
    if (reduceMotion || typeof window === 'undefined' || !window.DeviceOrientationEvent) return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      const nx = Math.max(-1, Math.min(1, event.gamma / 30));
      const ny = Math.max(-1, Math.min(1, (event.beta - 35) / 30));
      pointerTiltRef.current = { x: nx * 0.7, y: ny * 0.7 };
      invalidateTriggerRef.current?.();
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [reduceMotion]);

  if (!webglOk || contextLost) {
    return <PassportFallback2D {...props} />;
  }

  return (
    <div
      data-testid="passport-3d-canvas"
      className="relative h-full w-full select-none touch-pan-y"
      onPointerMove={(e) => {
        if (reduceMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerTiltRef.current = { x: nx, y: ny };
        invalidateTriggerRef.current?.();
      }}
      onPointerLeave={() => {
        pointerTiltRef.current = { x: 0, y: 0 };
        invalidateTriggerRef.current?.();
      }}
    >
      <Canvas
        shadows={!softwareGl}
        dpr={softwareGl ? 1 : [1, 2]}
        frameloop="demand"
        camera={{ position: [0, 3.6, 4.25], fov: 35, near: 0.1, far: 40 }}
        gl={{ antialias: !softwareGl, powerPreference: 'high-performance', alpha: true }}
        onCreated={({ gl, invalidate }) => {
          invalidateTriggerRef.current = invalidate;
          gl.domElement.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
            setContextLost(true);
          });
          gl.domElement.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <StudioEnvironment enableShadows={!softwareGl} />
        <InteractiveBook
          {...props}
          pointerTiltRef={pointerTiltRef}
          isSoftwareGl={softwareGl}
        />
      </Canvas>
    </div>
  );
}
