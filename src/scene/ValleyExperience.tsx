import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { SkyAndAtmosphere } from './SkyAndAtmosphere';
import { ValleyTerrain } from './ValleyTerrain';
import { CathedralGate } from './landmarks/CathedralGate';
import { GrandSquare } from './landmarks/GrandSquare';
import { NordicVillage } from './landmarks/NordicVillage';
import { AlpineViaductTrain } from './landmarks/AlpineViaductTrain';
import { FrozenLake } from './landmarks/FrozenLake';
import { CrystalCarousel } from './landmarks/CrystalCarousel';
import { FrozenWaterfall } from './landmarks/FrozenWaterfall';
import { PineShrine } from './landmarks/PineShrine';
import { StarlightObservatory } from './landmarks/StarlightObservatory';
import { ClocktowerPlaza } from './landmarks/ClocktowerPlaza';
import { CoveredBridge } from './landmarks/CoveredBridge';
import { WinterTownsfolk } from './landmarks/WinterTownsfolk';
import { InteractiveWorldItems } from './InteractiveWorldItems';
import { AnimeCameraRig } from './AnimeCameraRig';
import { AnimeMotionFX } from './AnimeMotionFX';
import { scrollState } from '../store/scrollState';

function DynamicPostFX() {
  const offsetVec = useMemo(() => new THREE.Vector2(0.00015, 0.00015), []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chromaRef = useRef<any>(null);

  useFrame(() => {
    const v = 0.00015 + scrollState.absVelocity * 0.0015;
    offsetVec.set(v, v * 0.45);
    if (chromaRef.current?.offset) {
      chromaRef.current.offset.set(v, v * 0.45);
    }
  });

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1.06}
        luminanceSmoothing={0.3}
        intensity={0.58}
        radius={0.68}
      />
      <ChromaticAberration ref={chromaRef} offset={offsetVec} radialModulation={true} modulationOffset={0.35} />
      <Vignette eskil={false} offset={0.22} darkness={0.4} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export function ValleyExperience() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 50, near: 0.2, far: 480, position: [0, 7.2, 64] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06
      }}
    >
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={0.95} position={[0, 20, -40]} scale={[40, 12, 1]} color="#7db2ff" />
          <Lightformer intensity={0.78} position={[-25, 10, 20]} scale={[20, 10, 1]} color="#ffbe73" />
          <Lightformer intensity={0.52} position={[25, 8, 15]} scale={[20, 10, 1]} color="#4ca8d9" />
        </Environment>

        <SkyAndAtmosphere />
        <ValleyTerrain />

        {/* All 9 Handcrafted Grounded Alpine Valley Landmarks */}
        <CathedralGate />
        <GrandSquare />
        <NordicVillage />
        <AlpineViaductTrain />
        <FrozenLake />
        <CrystalCarousel />
        <FrozenWaterfall />
        <PineShrine />
        <StarlightObservatory />
        <ClocktowerPlaza />
        <CoveredBridge />
        <WinterTownsfolk />

        <InteractiveWorldItems />
        <AnimeMotionFX />
        <AnimeCameraRig />
        <DynamicPostFX />
      </Suspense>
    </Canvas>
  );
}
