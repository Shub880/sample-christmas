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
import { QuarksVFX } from './QuarksVFX';
import { WorldTouchMagic } from './WorldTouchMagic';
import { SkySantaFlyover } from './SkySantaFlyover';
import { scrollState } from '../store/scrollState';
import { useDeviceProfile } from '../utils/deviceProfile';

/**
 * Ultra-crisp, zero-grain PostFX pipeline:
 * - No Noise film grain and no 360p DepthOfField blur so every snowflake, timber beam,
 *   and stained-glass pane renders tack-sharp at native HiDPI resolution.
 * - Zero ChromaticAberration at rest; gently engages only during fast anime whip-scrolls.
 */
function DynamicPostFX() {
  const offsetVec = useMemo(() => new THREE.Vector2(0, 0), []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chromaRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bloomRef = useRef<any>(null);

  useFrame(() => {
    const vel = scrollState.absVelocity;
    const v = scrollState.reducedMotion ? 0 : Math.max(0, vel - 0.12) * 0.0014;
    offsetVec.set(v, v * 0.4);
    if (chromaRef.current?.offset) {
      chromaRef.current.offset.set(v, v * 0.4);
    }
    if (bloomRef.current) {
      bloomRef.current.intensity = 0.44 + vel * 0.18;
    }
  });

  return (
    <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
      <Bloom
        ref={bloomRef}
        mipmapBlur
        luminanceThreshold={1.12}
        luminanceSmoothing={0.22}
        intensity={0.44}
        radius={0.56}
      />
      <ChromaticAberration ref={chromaRef} offset={offsetVec} radialModulation={true} modulationOffset={0.48} />
      <Vignette eskil={false} offset={0.28} darkness={0.34} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export function ValleyExperience() {
  const { isPortrait } = useDeviceProfile();

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: isPortrait ? 62 : 48, near: 0.65, far: 380, position: [0, 7.2, 64] }}
      gl={{
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08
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
        <SkySantaFlyover />
        <AnimeCameraRig />
        <DynamicPostFX />
      </Suspense>
    </Canvas>
  );
}
