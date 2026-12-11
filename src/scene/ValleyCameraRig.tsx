import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useValleyStore } from '../store/useValleyStore';
import { getTerrainHeight } from '../world/terrain';

export function ValleyCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const cameraRequest = useValleyStore((s) => s.cameraRequest);
  const clearCameraRequest = useValleyStore((s) => s.clearCameraRequest);
  const tourMode = useValleyStore((s) => s.tourMode);
  const setTourMode = useValleyStore((s) => s.setTourMode);

  const keys = useRef<Record<string, boolean>>({});
  const goalPos = useRef<THREE.Vector3 | null>(null);
  const goalTarget = useRef<THREE.Vector3 | null>(null);
  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const moveDelta = useRef(new THREE.Vector3());

  // Initialize camera looking at Evergreen Square
  useEffect(() => {
    camera.position.set(0, 7.5, 25);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 5.5, 0);
      controlsRef.current.update();
    }
  }, [camera]);

  // Trigger smooth fly-to when landmark or ground double-click requested
  useEffect(() => {
    if (!cameraRequest) return;
    goalPos.current = new THREE.Vector3(...cameraRequest.pos);
    goalTarget.current = new THREE.Vector3(...cameraRequest.target);
  }, [cameraRequest]);

  // WASD / Arrow keyboard roaming (ignored when typing inside inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keys.current[k] = true;
        goalPos.current = null;
        goalTarget.current = null;
        if (useValleyStore.getState().tourMode) setTourMode(false);
      }
      if (k === 'h') {
        const cur = useValleyStore.getState().photoMode;
        useValleyStore.getState().setPhotoMode(!cur);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [setTourMode]);

  useFrame((state, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const dt = Math.min(delta, 0.05);

    // 1. Slow documentary Cinematic Tour
    if (tourMode) {
      const t = state.clock.elapsedTime * 0.075;
      const rx = Math.sin(t) * 44;
      const rz = Math.cos(t) * 44 - 10;
      const ry = 14 + Math.sin(t * 2.1) * 6.5;
      camera.position.lerp(new THREE.Vector3(rx, ry, rz), dt * 1.4);
      ctrl.target.lerp(new THREE.Vector3(Math.sin(t * 0.7) * 10, 4.5, -10 + Math.cos(t * 0.7) * 10), dt * 1.4);
      ctrl.update();
      return;
    }

    // 2. Smooth fly-to transition
    if (goalPos.current && goalTarget.current) {
      const factor = 1 - Math.exp(-5.0 * dt);
      camera.position.lerp(goalPos.current, factor);
      ctrl.target.lerp(goalTarget.current, factor);
      if (
        camera.position.distanceTo(goalPos.current) < 0.18 &&
        ctrl.target.distanceTo(goalTarget.current) < 0.18
      ) {
        goalPos.current = null;
        goalTarget.current = null;
        clearCameraRequest();
      }
    }

    // 3. WASD / Arrow Free-Roam gliding over snow terrain
    const k = keys.current;
    const moveZ = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0);
    const moveX = (k['d'] || k['arrowright'] ? 1 : 0) - (k['a'] || k['arrowleft'] ? 1 : 0);

    if (moveZ !== 0 || moveX !== 0) {
      camera.getWorldDirection(forward.current);
      forward.current.y = 0;
      forward.current.normalize();
      right.current.crossVectors(forward.current, camera.up).normalize();

      const speed = 17.5 * dt;
      moveDelta.current
        .set(0, 0, 0)
        .addScaledVector(forward.current, moveZ * speed)
        .addScaledVector(right.current, moveX * speed);

      const nextCamX = THREE.MathUtils.clamp(camera.position.x + moveDelta.current.x, -72, 72);
      const nextCamZ = THREE.MathUtils.clamp(camera.position.z + moveDelta.current.z, -76, 68);
      const dx = nextCamX - camera.position.x;
      const dz = nextCamZ - camera.position.z;

      camera.position.x += dx;
      camera.position.z += dz;
      ctrl.target.x += dx;
      ctrl.target.z += dz;
    }

    // Keep camera cleanly above the snow surface at all times
    const floorY = Math.max(getTerrainHeight(camera.position.x, camera.position.z) + 1.85, 1.2);
    if (camera.position.y < floorY) {
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, floorY, 0.25);
    }

    ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.62}
      zoomSpeed={0.85}
      panSpeed={0.75}
      minDistance={4.2}
      maxDistance={92}
      maxPolarAngle={Math.PI * 0.485}
      onStart={() => {
        goalPos.current = null;
        goalTarget.current = null;
        if (tourMode) setTourMode(false);
      }}
    />
  );
}
