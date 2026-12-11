import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { scrollState } from '../store/scrollState';
import { useValleyStore } from '../store/useValleyStore';
import { getTerrainHeight } from '../world/terrain';

// Keyframed FOV curve for anime-edit speed-ramps (wide swoop -> intimate closeup -> climax wide)
function sampleFov(p: number): number {
  const keys: [number, number][] = [
    [0.0, 52],
    [0.12, 44],
    [0.24, 39],
    [0.36, 56], // whip transition into Lantern Street
    [0.46, 44],
    [0.58, 54], // low skim across Mirror Lake
    [0.68, 41], // dramatic look up at Frozen Icefall
    [0.80, 58], // vertical surge into 120 Sky Lanterns climax
    [0.92, 48],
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

// Dutch-angle cinema roll keyed at sweeping turns
function sampleRoll(p: number, vel: number): number {
  const curveRoll =
    Math.sin(p * Math.PI * 6.0) * 0.045 +
    Math.sin(p * Math.PI * 12.0) * 0.018;
  const velKick = THREE.MathUtils.clamp(vel * 4.5, -0.09, 0.09);
  return curveRoll + velKick;
}

export function AnimeCameraRig() {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const freeRoam = useValleyStore((s) => s.freeRoam);
  const cameraRequest = useValleyStore((s) => s.cameraRequest);
  const clearCameraRequest = useValleyStore((s) => s.clearCameraRequest);

  // 6-Act Choreographed Cinema Spline (carefully routed clear of every pine tree!)
  const { posCurve, lookCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(
      [
        // Act 1: High Moonrise & Aurora Descent over Evergreen Square
        new THREE.Vector3(-6, 17.5, 42),
        new THREE.Vector3(2, 11.2, 29),
        // Act 2: Sweeping low-to-high anime orbit around the Grand Evergreen Tree
        new THREE.Vector3(12, 5.2, 16),
        new THREE.Vector3(0, 7.6, 19.5),
        new THREE.Vector3(-12.5, 9.2, 12),
        // Act 3: Intimate low glide right down Nordic Lantern Street
        new THREE.Vector3(-17.5, 5.4, 8.5),
        new THREE.Vector3(-27.5, 4.6, -2.5),
        new THREE.Vector3(-21.0, 6.2, -13.5),
        // Act 4: Skimming low over Mirror Lake & tilting up at Frozen Icefall
        new THREE.Vector3(11.5, 4.2, 22.5),
        new THREE.Vector3(22.5, 2.8, 12.0),
        new THREE.Vector3(22.0, 5.4, -10.5),
        // Act 5: Vertical surge past Starlight Observatory into the Sky of 120 Lanterns
        new THREE.Vector3(8.5, 16.5, -34.0),
        new THREE.Vector3(12.5, 21.5, -43.5),
        new THREE.Vector3(0, 29.0, -32.0),
        // Act 6: Grand Panoramic Finale over the entire glowing valley
        new THREE.Vector3(-26, 26.5, 34.0)
      ],
      false,
      'catmullrom',
      0.45
    );

    const lookCurve = new THREE.CatmullRomCurve3(
      [
        // Act 1: Look toward Moon, Aurora & Evergreen silhouette
        new THREE.Vector3(0, 14.5, -18),
        new THREE.Vector3(0, 9.5, 0),
        // Act 2: Track up the igniting Grand Christmas Tree
        new THREE.Vector3(0, 4.8, 0),
        new THREE.Vector3(0, 7.8, 0),
        new THREE.Vector3(0, 11.8, 0),
        // Act 3: Gaze down cozy Nordic cabins & glowing windows
        new THREE.Vector3(-27, 3.6, -2),
        new THREE.Vector3(-31, 3.8, -11),
        new THREE.Vector3(-26, 4.0, -24),
        // Act 4: Mirror Lake pier -> Frozen Waterfall & Stone Bridge
        new THREE.Vector3(26, 1.2, 11),
        new THREE.Vector3(31, 2.4, -8),
        new THREE.Vector3(36, 7.8, -28),
        // Act 5: Observatory dome -> Sky of rising lanterns & Aurora
        new THREE.Vector3(-1, 15.2, -56),
        new THREE.Vector3(0, 23.0, -56),
        new THREE.Vector3(0, 26.0, -68),
        // Act 6: Full glowing Wintervale Valley panorama
        new THREE.Vector3(0, 5.0, -8)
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

  // Global keyboard shortcuts (H = Photo mode, Arrow Down/Up = nudge scroll)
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
          scrollState.target = Math.min(1, scrollState.target + 0.055);
        } else if (k === 'arrowup' || k === 'pageup') {
          e.preventDefault();
          scrollState.target = Math.max(0, scrollState.target - 0.055);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Always smoothly damp virtual scroll inertia
    const prev = scrollState.progress;
    const damp = 1 - Math.exp(-5.2 * dt);
    scrollState.progress = THREE.MathUtils.lerp(scrollState.progress, scrollState.target, damp);
    const instVel = (scrollState.progress - prev) / Math.max(dt, 0.008);
    scrollState.velocity = THREE.MathUtils.lerp(scrollState.velocity, instVel, 1 - Math.exp(-9 * dt));
    scrollState.absVelocity = THREE.MathUtils.lerp(
      scrollState.absVelocity,
      Math.min(1, Math.abs(scrollState.velocity) * 2.8),
      1 - Math.exp(-7 * dt)
    );

    if (!freeRoam) {
      // === ANIME-EDIT SCROLL CHOREOGRAPHY MODE ===
      const p = THREE.MathUtils.clamp(scrollState.progress, 0, 1);
      posCurve.getPointAt(p, tmpPos);
      lookCurve.getPointAt(p, tmpLook);

      // Subtle living handheld cinema breath + mouse parallax depth
      tmpPos.x += scrollState.mouseX * 1.45 + Math.sin(t * 0.55) * 0.22;
      tmpPos.y += -scrollState.mouseY * 0.95 + Math.cos(t * 0.45) * 0.16;

      // Never dip below snow
      const floorY = Math.max(getTerrainHeight(tmpPos.x, tmpPos.z) + 1.5, 0.8);
      if (tmpPos.y < floorY) tmpPos.y = floorY;

      camera.position.lerp(tmpPos, 1 - Math.exp(-10 * dt));
      camera.lookAt(tmpLook);

      // Dynamic Dutch-angle cinema roll & FOV speed-ramp
      const targetRoll = sampleRoll(p, scrollState.velocity);
      smoothedRoll.current = THREE.MathUtils.lerp(smoothedRoll.current, targetRoll, 1 - Math.exp(-6 * dt));
      camera.rotation.z += smoothedRoll.current;

      if (camera instanceof THREE.PerspectiveCamera) {
        const velFovBoost = scrollState.absVelocity * 9.5;
        const targetFov = sampleFov(p) + velFovBoost;
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-5.5 * dt));
        camera.updateProjectionMatrix();
      }
    } else if (controlsRef.current) {
      // === OPTIONAL FREE ROAM ORBIT MODE ===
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
      dampingFactor={0.055}
      minDistance={4.2}
      maxDistance={92}
      maxPolarAngle={Math.PI * 0.485}
      onStart={() => {
        goalPos.current = null;
        goalTarget.current = null;
      }}
    />
  ) : null;
}
