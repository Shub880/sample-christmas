import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSanctuaryStore } from '../store/useSanctuaryStore';
import { audioEngine } from '../audio/AudioEngine';

export function CameraRig() {
  const { camera, pointer } = useThree();
  const scrollCurrent = useRef(0);
  const pointerSmooth = useRef(new THREE.Vector2(0, 0));

  const camCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        // Chapter I: Obsidian Fjord -> Punch straight through Liquid-Glass Portal at z = -22
        new THREE.Vector3(0, 4.4, 16),
        new THREE.Vector3(0.3, 4.4, -12),
        new THREE.Vector3(0, 4.6, -34),
        // Chapter II: 16,000-Particle Cathedral Christmas Tree (z = -74)
        new THREE.Vector3(11.5, 6.4, -60),
        new THREE.Vector3(8.5, 10.2, -84),
        // Chapter III: Arched Crystal Bridge & Nordic Glass Pavilion (z = -134)
        new THREE.Vector3(-4.2, 6.2, -110),
        new THREE.Vector3(0.2, 5.6, -133),
        new THREE.Vector3(3.6, 8.6, -152),
        // Chapter IV: Celestial Orrery & Constellations (z = -190)
        new THREE.Vector3(-2.5, 15.0, -171),
        new THREE.Vector3(0.5, 17.0, -184),
        // Chapter V: Floating Liquid-Glass Summit Observatory (z = -246)
        new THREE.Vector3(0, 20.0, -216),
        new THREE.Vector3(0, 18.6, -231)
      ]),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 4.4, -22),
        new THREE.Vector3(0, 4.5, -32),
        new THREE.Vector3(0, 7.2, -74),
        new THREE.Vector3(0, 8.2, -74),
        new THREE.Vector3(0, 9.2, -74),
        new THREE.Vector3(0, 5.4, -134),
        new THREE.Vector3(0, 7.0, -148),
        new THREE.Vector3(0, 12.2, -172),
        new THREE.Vector3(0, 17.2, -195),
        new THREE.Vector3(0, 18.4, -206),
        new THREE.Vector3(0, 18.2, -246),
        new THREE.Vector3(0, 18.6, -254)
      ]),
    []
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const { scrollTarget, activeChapter, setActiveChapter, entered } = useSanctuaryStore.getState();

    const damp = 1 - Math.exp(-delta * 3.4);
    scrollCurrent.current += (scrollTarget - scrollCurrent.current) * damp;
    pointerSmooth.current.x += (pointer.x - pointerSmooth.current.x) * 0.05;
    pointerSmooth.current.y += (pointer.y - pointerSmooth.current.y) * 0.05;

    const p = Math.max(0.0001, Math.min(0.9999, scrollCurrent.current));

    const nextChapter = p < 0.20 ? 0 : p < 0.43 ? 1 : p < 0.66 ? 2 : p < 0.87 ? 3 : 4;
    if (nextChapter !== activeChapter) {
      setActiveChapter(nextChapter);
    }

    audioEngine.setHearthPresence(entered && nextChapter === 2 ? 1.0 : 0.0);

    camCurve.getPointAt(p, tmpPos);
    lookCurve.getPointAt(p, tmpLook);

    // Cinema Portal Warp FOV Surge when flying through the Liquid-Glass Portal around p ≈ 0.14
    const portalProximity = Math.exp(-Math.pow((p - 0.145) / 0.045, 2));
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = 48 + portalProximity * 18;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, delta * 5.0);
        camera.updateProjectionMatrix();
      }
    }

    const t = state.clock.elapsedTime;
    const swayX = Math.sin(t * 0.32) * 0.32 + pointerSmooth.current.x * 1.5;
    const swayY = Math.cos(t * 0.26) * 0.18 + pointerSmooth.current.y * 0.88;

    camera.position.set(tmpPos.x + swayX, tmpPos.y + swayY, tmpPos.z);
    camera.lookAt(tmpLook.x + pointerSmooth.current.x * 0.65, tmpLook.y + pointerSmooth.current.y * 0.45, tmpLook.z);
  });

  return null;
}
