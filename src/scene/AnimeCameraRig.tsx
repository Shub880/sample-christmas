import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { scrollState } from '../store/scrollState';
import { useValleyStore } from '../store/useValleyStore';
import { getTerrainHeight } from '../world/terrain';

// 9-Act Anime-Edit FOV Speed-Ramp Curve
function sampleFov(p: number): number {
  const keys: [number, number][] = [
    [0.0, 50],
    [0.08, 42], // punching through the Cathedral Stone Archway
    [0.17, 38], // tight orbital focus on Grand Evergreen Tree
    [0.29, 55], // whip-rush into 8-cabin Lantern Village
    [0.42, 46], // dramatic upward look at Midnight Express on Viaduct
    [0.54, 54], // low skim over Mirror Lake & Crystal Carousel
    [0.66, 40], // towering Frozen Icefall tilt-up
    [0.76, 43], // intimate Whispering Pines & Frost Stag clearing
    [0.86, 58], // vertical surge into 180 Sky Lanterns climax
    [0.96, 46],
    [1.0, 45]
  ];
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, f0] = keys[i];
    const [p1, f1] = keys[i + 1];
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0);
      const s = t * t * (3 - 2 * t);
      return THREE.MathUtils.lerp(f0, f1, s);
    }
  }
  return 46;
}

function sampleRoll(p: number, vel: number): number {
  const curveRoll =
    Math.sin(p * Math.PI * 9.0) * 0.042 +
    Math.sin(p * Math.PI * 18.0) * 0.015;
  const velKick = THREE.MathUtils.clamp(vel * 4.5, -0.085, 0.085);
  return curveRoll + velKick;
}

export function AnimeCameraRig() {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const freeRoam = useValleyStore((s) => s.freeRoam);
  const cameraRequest = useValleyStore((s) => s.cameraRequest);
  const clearCameraRequest = useValleyStore((s) => s.clearCameraRequest);

  // 9-Act Expanded Cinematic Camera Spline across the full 360x360 Alpine Valley
  const { posCurve, lookCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(
      [
        // Act 1: Approach & fly right through the Cathedral Stone Archway & Lantern Avenue
        new THREE.Vector3(0, 7.2, 64),
        new THREE.Vector3(0, 5.2, 42),
        new THREE.Vector3(3.5, 6.4, 26),
        // Act 2: Sweeping anime orbit around Evergreen Square as fairy lights ignite upward
        new THREE.Vector3(12.5, 5.4, 14),
        new THREE.Vector3(0, 8.2, 18.5),
        new THREE.Vector3(-12.5, 8.6, 10),
        // Act 3: Sweep past North Star Covered Bridge into 8-cabin Nordic Lantern Village
        new THREE.Vector3(-34.0, 5.8, 22.0),
        new THREE.Vector3(-26.5, 4.8, 3.5),
        new THREE.Vector3(-29.5, 4.8, -4.0),
        // Act 4: Dramatic sweep up toward the Alpine Viaduct & Midnight Christmas Steam Train
        new THREE.Vector3(-39.0, 9.5, -18.0),
        new THREE.Vector3(-32.0, 15.5, -28.0),
        // Act 5: Skim over Mirror Lake Skaters -> Crystal Carousel -> Alpine Gothic Clocktower
        new THREE.Vector3(12.0, 4.2, 23.0),
        new THREE.Vector3(34.0, 3.8, 22.0),
        new THREE.Vector3(39.0, 6.8, 6.5),
        // Act 6: Cross Stone Footbridge & tilt up the Frozen Icefall
        new THREE.Vector3(21.5, 5.2, -11.5),
        new THREE.Vector3(24.5, 7.2, -19.5),
        // Act 7: Quiet glide into Whispering Pines & Frost Stag Clearing
        new THREE.Vector3(-16.0, 7.2, -26.0),
        new THREE.Vector3(-25.0, 5.4, -34.0),
        // Act 8: Vertical surge past Starlight Observatory & Armillary Sphere into 180 Sky Lanterns
        new THREE.Vector3(11.0, 17.5, -39.0),
        new THREE.Vector3(0, 29.5, -30.0),
        // Act 9: Sweeping 360° Grand Panorama Finale over the entire illuminated valley
        new THREE.Vector3(-32, 32.0, 44.0)
      ],
      false,
      'catmullrom',
      0.45
    );

    const lookCurve = new THREE.CatmullRomCurve3(
      [
        // Act 1: Straight through the glowing Belfry Archway toward the Grand Tree
        new THREE.Vector3(0, 8.2, 42),
        new THREE.Vector3(0, 6.5, 16),
        new THREE.Vector3(0, 7.5, 0),
        // Act 2: Track up the igniting Grand Christmas Tree
        new THREE.Vector3(0, 4.8, 0),
        new THREE.Vector3(0, 8.2, 0),
        new THREE.Vector3(0, 11.8, 0),
        // Act 3: Gaze across Covered Bridge into Nordic Lantern Village
        new THREE.Vector3(-46, 3.6, 22),
        new THREE.Vector3(-28, 3.8, -2),
        new THREE.Vector3(-35, 4.2, -12),
        // Act 4: Look up at the soaring Alpine Viaduct & moving Midnight Steam Train
        new THREE.Vector3(-48, 17.5, -48),
        new THREE.Vector3(-44, 17.5, -52),
        // Act 5: Mirror Lake skaters -> Crystal Carousel -> Clocktower
        new THREE.Vector3(28, 1.5, 12),
        new THREE.Vector3(51, 3.8, 19),
        new THREE.Vector3(46, 10.5, -8),
        // Act 6: Stone Footbridge -> Frozen Waterfall Cascade
        new THREE.Vector3(34, 4.5, -24),
        new THREE.Vector3(36, 8.2, -29),
        // Act 7: Wishing Archway & Frost Stag
        new THREE.Vector3(-32, 4.6, -38),
        new THREE.Vector3(-34, 4.6, -42),
        // Act 8: Observatory Dome & Armillary Sphere -> Sky of 180 Wishes & Aurora
        new THREE.Vector3(-1, 15.6, -56),
        new THREE.Vector3(0, 28.0, -68),
        // Act 9: Entire Wintervale Valley Panorama
        new THREE.Vector3(0, 5.5, -6)
      ],
      false,
      'catmullrom',
      0.45
    );

    return { posCurve, lookCurve };
  }, []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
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
          scrollState.target = Math.min(1, scrollState.target + 0.045);
        } else if (k === 'arrowup' || k === 'pageup') {
          e.preventDefault();
          scrollState.target = Math.max(0, scrollState.target - 0.045);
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
    const damp = 1 - Math.exp(-8.2 * dt);
    scrollState.progress = THREE.MathUtils.lerp(scrollState.progress, scrollState.target, damp);
    const instVel = (scrollState.progress - prev) / Math.max(dt, 0.008);
    scrollState.velocity = THREE.MathUtils.lerp(scrollState.velocity, instVel, 1 - Math.exp(-9 * dt));
    scrollState.absVelocity = THREE.MathUtils.lerp(
      scrollState.absVelocity,
      Math.min(1, Math.abs(scrollState.velocity) * 3.0),
      1 - Math.exp(-7 * dt)
    );

    if (!freeRoam) {
      const p = THREE.MathUtils.clamp(scrollState.progress, 0, 1);
      posCurve.getPointAt(p, tmpPos);
      lookCurve.getPointAt(p, tmpLook);

      tmpPos.x += scrollState.mouseX * 1.45 + Math.sin(t * 0.55) * 0.22;
      tmpPos.y += -scrollState.mouseY * 0.95 + Math.cos(t * 0.45) * 0.16;

      const floorY = Math.max(getTerrainHeight(tmpPos.x, tmpPos.z) + 1.5, 0.9);
      if (tmpPos.y < floorY) tmpPos.y = floorY;

      camera.position.lerp(tmpPos, 1 - Math.exp(-14 * dt));
      camera.lookAt(tmpLook);

      const targetRoll = sampleRoll(p, scrollState.velocity);
      smoothedRoll.current = THREE.MathUtils.lerp(smoothedRoll.current, targetRoll, 1 - Math.exp(-6 * dt));
      camera.rotation.z += smoothedRoll.current;

      if (camera instanceof THREE.PerspectiveCamera) {
        const velFovBoost = scrollState.absVelocity * 8.5;
        const targetFov = sampleFov(p) + velFovBoost;
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-5.5 * dt));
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
      if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - 46) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, 46, dt * 4);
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
