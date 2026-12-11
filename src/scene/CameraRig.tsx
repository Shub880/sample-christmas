import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSanctuaryStore } from '../store/useSanctuaryStore';
import { audioEngine } from '../audio/AudioEngine';

export function CameraRig() {
  const { camera, pointer } = useThree();
  const scrollCurrent = useRef(0);
  const pointerSmooth = useRef(new THREE.Vector2(0, 0));

  // Sweeping 250-unit deep 5-world flight path
  const camCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        // Chapter I: Obsidian Fjord (z = 16 -> -26, flies straight through refractive portal at z = -22)
        new THREE.Vector3(0, 4.4, 16),
        new THREE.Vector3(0.4, 4.2, -14),
        new THREE.Vector3(0, 4.5, -36),
        // Chapter II: Cathedral of Glass & Sound (z = -74)
        new THREE.Vector3(10.5, 6.2, -62),
        new THREE.Vector3(8.5, 9.4, -84),
        // Chapter III: Hearth Bridge & Lantern River (z = -132)
        new THREE.Vector3(-4.5, 5.8, -112),
        new THREE.Vector3(0.2, 5.4, -134),
        new THREE.Vector3(3.2, 8.2, -152),
        // Chapter IV: Constellation Observatory (z = -188)
        new THREE.Vector3(-2.5, 14.5, -172),
        new THREE.Vector3(0.5, 16.5, -184),
        // Chapter V: Starlight Summit (z = -234)
        new THREE.Vector3(0, 19.5, -216),
        new THREE.Vector3(0, 18.2, -230)
      ]),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 4.0, -22),
        new THREE.Vector3(0, 4.4, -34),
        new THREE.Vector3(0, 6.8, -74),
        new THREE.Vector3(0, 7.6, -74),
        new THREE.Vector3(0, 8.8, -74),
        new THREE.Vector3(0, 5.2, -134),
        new THREE.Vector3(0, 7.2, -148),
        new THREE.Vector3(0, 12.0, -172),
        new THREE.Vector3(0, 16.8, -194),
        new THREE.Vector3(0, 18.2, -206),
        new THREE.Vector3(0, 18.0, -246),
        new THREE.Vector3(0, 18.4, -254)
      ]),
    []
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const { scrollTarget, activeChapter, setActiveChapter, entered } = useSanctuaryStore.getState();

    // Smooth cinematic damping
    const damp = 1 - Math.exp(-delta * 3.4);
    scrollCurrent.current += (scrollTarget - scrollCurrent.current) * damp;
    pointerSmooth.current.x += (pointer.x - pointerSmooth.current.x) * 0.05;
    pointerSmooth.current.y += (pointer.y - pointerSmooth.current.y) * 0.05;

    const p = Math.max(0.0001, Math.min(0.9999, scrollCurrent.current));

    // Determine active chapter (0..4)
    const nextChapter = p < 0.20 ? 0 : p < 0.43 ? 1 : p < 0.66 ? 2 : p < 0.87 ? 3 : 4;
    if (nextChapter !== activeChapter) {
      setActiveChapter(nextChapter);
    }

    // Fade procedural crackling fireplace ambience in during Chapter III
    const hearthPresence = entered && nextChapter === 2 ? 1.0 : 0.0;
    audioEngine.setHearthPresence(hearthPresence);

    camCurve.getPointAt(p, tmpPos);
    lookCurve.getPointAt(p, tmpLook);

    const t = state.clock.elapsedTime;
    const swayX = Math.sin(t * 0.32) * 0.32 + pointerSmooth.current.x * 1.45;
    const swayY = Math.cos(t * 0.26) * 0.18 + pointerSmooth.current.y * 0.85;

    camera.position.set(tmpPos.x + swayX, tmpPos.y + swayY, tmpPos.z);
    camera.lookAt(tmpLook.x + pointerSmooth.current.x * 0.6, tmpLook.y + pointerSmooth.current.y * 0.4, tmpLook.z);
  });

  return null;
}
