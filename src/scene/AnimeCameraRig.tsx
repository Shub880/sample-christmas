import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { nudgeScroll, scrollState } from '../store/scrollState';
import { useValleyStore } from '../store/useValleyStore';
import { getTerrainHeight } from '../world/terrain';
import { getTheatreCameraRig, THEATRE_DURATION } from './theatreCameraState';
import { audioEngine } from '../audio/AudioEngine';
import { useDeviceProfile } from '../utils/deviceProfile';

/**
 * Strictly monotonic Anime-Edit Velocity-Graph Remapper:
 * Creates silky slow-mo dwells on every hero beat and smooth whip-accelerations
 * between acts, while staying 100% continuous and 100% reversible on scroll.
 */
function mapAnimeEditProgress(rawP: number): { mapped: number; whipFactor: number } {
  const p = THREE.MathUtils.clamp(rawP, 0, 1);
  if (scrollState.reducedMotion) {
    return { mapped: p, whipFactor: 0 };
  }
  const acts = 8;
  const amp = 0.42;
  const mapped = THREE.MathUtils.clamp(
    p - (amp / (Math.PI * 2 * acts)) * Math.sin(Math.PI * 2 * acts * p),
    0,
    1
  );
  const whipFactor = 0.5 - 0.5 * Math.cos(Math.PI * 2 * acts * p);
  return { mapped, whipFactor };
}

export function AnimeCameraRig() {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { isMobile, isPortrait } = useDeviceProfile();

  const freeRoam = useValleyStore((s) => s.freeRoam);
  const cameraRequest = useValleyStore((s) => s.cameraRequest);
  const clearCameraRequest = useValleyStore((s) => s.clearCameraRequest);

  const theatreRig = useMemo(() => getTheatreCameraRig(), []);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const smoothedLook = useRef(new THREE.Vector3(0, 8.2, 42));
  const goalPos = useRef<THREE.Vector3 | null>(null);
  const goalTarget = useRef<THREE.Vector3 | null>(null);
  const smoothedRoll = useRef(0);

  useEffect(() => {
    if (!cameraRequest) return;
    goalPos.current = new THREE.Vector3(...cameraRequest.pos);
    goalTarget.current = new THREE.Vector3(...cameraRequest.target);
  }, [cameraRequest]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'h') {
        useValleyStore.getState().setPhotoMode(!useValleyStore.getState().photoMode);
      } else if (!useValleyStore.getState().freeRoam) {
        if (k === 'arrowdown' || k === ' ' || k === 'pagedown') {
          e.preventDefault();
          nudgeScroll(0.045);
        } else if (k === 'arrowup' || k === 'pageup') {
          e.preventDefault();
          nudgeScroll(-0.045);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const prev = scrollState.progress;
    const damp = 1 - Math.exp(-7.2 * dt);
    scrollState.progress = THREE.MathUtils.lerp(scrollState.progress, scrollState.target, damp);
    const instVel = (scrollState.progress - prev) / Math.max(dt, 0.008);
    scrollState.velocity = THREE.MathUtils.lerp(scrollState.velocity, instVel, 1 - Math.exp(-7.5 * dt));
    scrollState.absVelocity = THREE.MathUtils.lerp(
      scrollState.absVelocity,
      Math.min(1, Math.abs(scrollState.velocity) * 3.4),
      1 - Math.exp(-5.8 * dt)
    );

    audioEngine.setScrollWhoosh(scrollState.absVelocity);

    // Portrait phones get a natural +14° FOV boost so landmarks & celebrations never crop horizontally
    const portraitFovBonus = isPortrait ? 14 : 0;

    if (!freeRoam) {
      const { mapped, whipFactor } = mapAnimeEditProgress(scrollState.progress);
      scrollState.whipFactor = whipFactor;

      theatreRig.sheet.sequence.position = mapped * THEATRE_DURATION;
      const v = theatreRig.cameraObj.value;

      tmpPos.set(v.posX, v.posY, v.posZ);
      tmpLook.set(v.lookX, v.lookY, v.lookZ);
      scrollState.dofFocus = v.dofFocus;

      if (!scrollState.reducedMotion) {
        const parallaxScale = isMobile ? 0.35 : 1.0;
        tmpPos.x += scrollState.mouseX * 1.4 * parallaxScale + Math.sin(t * 0.52) * 0.22;
        tmpPos.y += -scrollState.mouseY * 0.9 * parallaxScale + Math.cos(t * 0.44) * 0.16;

        const trainZone =
          THREE.MathUtils.smoothstep(mapped, 0.36, 0.43) * (1 - THREE.MathUtils.smoothstep(mapped, 0.45, 0.52));
        const fireworkZone = THREE.MathUtils.smoothstep(mapped, 0.84, 0.94);
        const rumble = trainZone * 0.085 + fireworkZone * Math.max(0, Math.sin(t * 1.8)) * 0.04;
        if (rumble > 0.001) {
          tmpPos.x += Math.sin(t * 28.0) * rumble;
          tmpPos.y += Math.cos(t * 33.0) * rumble * 0.72;
        }
      }

      const floorY = Math.max(getTerrainHeight(tmpPos.x, tmpPos.z) + 1.5, 0.9);
      if (tmpPos.y < floorY) tmpPos.y = floorY;

      const followRate = 9.5 + whipFactor * 5.0;
      camera.position.lerp(tmpPos, 1 - Math.exp(-followRate * dt));
      smoothedLook.current.lerp(tmpLook, 1 - Math.exp(-(followRate + 1.5) * dt));
      camera.lookAt(smoothedLook.current);

      const velKick = scrollState.reducedMotion
        ? 0
        : THREE.MathUtils.clamp(scrollState.velocity * 4.6 * (0.45 + whipFactor * 0.75), -0.09, 0.09);
      const targetRoll = (scrollState.reducedMotion ? 0 : v.roll) + velKick;
      smoothedRoll.current = THREE.MathUtils.lerp(smoothedRoll.current, targetRoll, 1 - Math.exp(-5.2 * dt));
      camera.rotation.z += smoothedRoll.current;

      if (camera instanceof THREE.PerspectiveCamera) {
        const velFovBoost = scrollState.reducedMotion ? 0 : scrollState.absVelocity * (7.2 + whipFactor * 6.0);
        const targetFov = Math.min(76, v.fov + portraitFovBonus + velFovBoost);
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-4.8 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (controlsRef.current) {
      const ctrl = controlsRef.current;
      if (goalPos.current && goalTarget.current) {
        const f = 1 - Math.exp(-5.0 * dt);
        camera.position.lerp(goalPos.current, f);
        ctrl.target.lerp(goalTarget.current, f);
        if (camera.position.distanceTo(goalPos.current) < 0.2) {
          goalPos.current = null;
          goalTarget.current = null;
          clearCameraRequest();
        }
      }
      const targetFreeFov = 46 + portraitFovBonus;
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - targetFreeFov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFreeFov, dt * 4);
        camera.updateProjectionMatrix();
      }
      ctrl.update();
    }
  });

  return freeRoam ? (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.085}
      enablePan={!isMobile}
      rotateSpeed={isMobile ? 0.72 : 1.0}
      zoomSpeed={isMobile ? 0.85 : 1.0}
      minDistance={4.2}
      maxDistance={125}
      maxPolarAngle={Math.PI * 0.485}
      onStart={() => {
        goalPos.current = null;
        goalTarget.current = null;
      }}
    />
  ) : null;
}
