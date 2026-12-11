import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { CHAPTERS } from '../data/sanctuaryContent';
import { useSanctuaryStore } from '../store/useSanctuaryStore';
import { CameraRig } from './CameraRig';
import { Atmosphere } from './Atmosphere';
import { World1Fjord } from './worlds/World1Fjord';
import { World2CathedralTree } from './worlds/World2CathedralTree';
import { World3HearthBridge } from './worlds/World3HearthBridge';
import { World4Constellations } from './worlds/World4Constellations';
import { World5Summit } from './worlds/World5Summit';

function DynamicFog() {
  const { scene } = useThree();
  const activeChapter = useSanctuaryStore((s) => s.activeChapter);
  const currentColor = useRef(new THREE.Color(CHAPTERS[0].fogColor));
  const targetColor = useRef(new THREE.Color(CHAPTERS[0].fogColor));

  useFrame((_, delta) => {
    const ch = CHAPTERS[activeChapter] || CHAPTERS[0];
    targetColor.current.set(ch.fogColor);
    currentColor.current.lerp(targetColor.current, Math.min(1, delta * 2.2));
    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(currentColor.current);
      scene.fog.density += (ch.fogDensity - scene.fog.density) * Math.min(1, delta * 2.0);
    }
    scene.background = currentColor.current;
  });

  return <fogExp2 attach="fog" args={['#040a18', 0.017]} />;
}

export function Experience() {
  const aberrationOffset = useRef(new THREE.Vector2(0.00055, 0.00055));

  return (
    <>
      <DynamicFog />

      {/* Procedural Studio HDRI Environment for True Liquid-Glass Refraction */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="ring" intensity={2.2} color="#9be2ff" position={[0, 12, -10]} scale={16} />
        <Lightformer form="circle" intensity={3.0} color="#ffe0a3" position={[14, 8, 8]} scale={8} />
        <Lightformer form="rect" intensity={1.4} color="#4dd8e8" position={[-14, 6, -12]} scale={[18, 6, 1]} />
      </Environment>

      <ambientLight intensity={0.35} color="#8bb2e8" />
      <directionalLight position={[-18, 30, 14]} intensity={1.1} color="#bce2ff" />
      <directionalLight position={[18, 18, -20]} intensity={0.9} color="#ffd599" />

      <Stars radius={160} depth={90} count={2400} factor={4.5} saturation={0.4} fade speed={0.5} />

      <CameraRig />
      <Atmosphere />

      {/* Five Completely Distinct Spatial Worlds Along z = 0 → -240 */}
      <World1Fjord />
      <World2CathedralTree />
      <World3HearthBridge />
      <World4Constellations />
      <World5Summit />

      {/* Cinema Post-Processing Pipeline */}
      <EffectComposer multisampling={4}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.78}
          luminanceSmoothing={0.22}
          intensity={1.35}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={aberrationOffset.current}
          radialModulation={false}
          modulationOffset={0.15}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.62} />
      </EffectComposer>
    </>
  );
}
