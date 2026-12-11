import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import {
  Bloom,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette
} from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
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
import { QuarksVFX } from './QuarksVFX';
import { WorldTouchMagic } from './WorldTouchMagic';
import { scrollState } from '../store/scrollState';
import { useDeviceProfile } from '../utils/deviceProfile';

function DynamicPostFX({ enableDof }: { enableDof: boolean }) {
  const offsetVec = useMemo(() => new THREE.Vector2(0.00016, 0.00009), []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chromaRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bloomRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dofRef = useRef<any>(null);

  useFrame(() => {
    const vel = scrollState.absVelocity;
    const v = scrollState.reducedMotion ? 0.0001 : 0.00015 + vel * 0.0016;
    offsetVec.set(v, v * 0.42);
    if (chromaRef.current?.offset) {
      chromaRef.current.offset.set(v, v * 0.42);
    }
    if (bloomRef.current) {
      bloomRef.current.intensity = 0.56 + vel * 0.22;
    }
    if (dofRef.current?.circleOfConfusionMaterial?.uniforms?.focusDistance) {
      dofRef.current.circleOfConfusionMaterial.uniforms.focusDistance.value = scrollState.dofFocus;
    }
  });

  if (enableDof) {
    return (
      <EffectComposer multisampling={0}>
        <DepthOfField
          ref={dofRef}
          focusDistance={0.04}
          focalLength={0.045}
          bokehScale={1.65}
          height={360}
        />
        <Bloom
          ref={bloomRef}
          mipmapBlur
          luminanceThreshold={1.04}
          luminanceSmoothing={0.38}
          intensity={0.58}
          radius={0.74}
        />
        <ChromaticAberration ref={chromaRef} offset={offsetVec} radialModulation={true} modulationOffset={0.42} />
        <Noise opacity={0.024} blendFunction={BlendFunction.OVERLAY} />
        <Vignette eskil={false} offset={0.24} darkness={0.42} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={bloomRef}
        mipmapBlur
        luminanceThreshold={1.04}
        luminanceSmoothing={0.38}
        intensity={0.58}
        radius={0.74}
      />
      <ChromaticAberration ref={chromaRef} offset={offsetVec} radialModulation={true} modulationOffset={0.42} />
      <Noise opacity={0.022} blendFunction={BlendFunction.OVERLAY} />
      <Vignette eskil={false} offset={0.24} darkness={0.42} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export function ValleyExperience() {
  const { isPortrait } = useDeviceProfile();
  const [dpr, setDpr] = useState(1.25);
  const [enableDof, setEnableDof] = useState(true);

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ fov: isPortrait ? 62 : 48, near: 0.2, far: 480, position: [0, 7.2, 64] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06
      }}
    >
      <PerformanceMonitor
        onIncline={() => {
          setDpr(1.5);
          setEnableDof(true);
        }}
        onDecline={() => {
          setDpr(0.95);
          setEnableDof(false);
        }}
      />

      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={0.95} position={[0, 20, -40]} scale={[40, 12, 1]} color="#7db2ff" />
          <Lightformer intensity={0.78} position={[-25, 10, 20]} scale={[20, 10, 1]} color="#ffbe73" />
          <Lightformer intensity={0.52} position={[25, 8, 15]} scale={[20, 10, 1]} color="#4ca8d9" />
        </Environment>

        <SkyAndAtmosphere />
        <ValleyTerrain />

        {/* All Handcrafted Grounded Alpine Valley Landmarks */}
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
        <QuarksVFX />
        <WorldTouchMagic />
        <AnimeCameraRig />
        <DynamicPostFX enableDof={enableDof} />
      </Suspense>
    </Canvas>
  );
}
