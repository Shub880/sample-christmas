import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { SkyAndAtmosphere } from './SkyAndAtmosphere';
import { ValleyTerrain } from './ValleyTerrain';
import { GrandSquare } from './landmarks/GrandSquare';
import { NordicVillage } from './landmarks/NordicVillage';
import { FrozenLake } from './landmarks/FrozenLake';
import { FrozenWaterfall } from './landmarks/FrozenWaterfall';
import { PineShrine } from './landmarks/PineShrine';
import { StarlightObservatory } from './landmarks/StarlightObservatory';
import { InteractiveWorldItems } from './InteractiveWorldItems';
import { ValleyCameraRig } from './ValleyCameraRig';

export function ValleyExperience() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 46, near: 0.2, far: 420, position: [0, 7.5, 25] }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05
      }}
    >
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={0.9} position={[0, 20, -40]} scale={[40, 12, 1]} color="#7db2ff" />
          <Lightformer intensity={0.75} position={[-25, 10, 20]} scale={[20, 10, 1]} color="#ffbe73" />
          <Lightformer intensity={0.5} position={[25, 8, 15]} scale={[20, 10, 1]} color="#4ca8d9" />
        </Environment>

        <SkyAndAtmosphere />
        <ValleyTerrain />

        <GrandSquare />
        <NordicVillage />
        <FrozenLake />
        <FrozenWaterfall />
        <PineShrine />
        <StarlightObservatory />

        <InteractiveWorldItems />

        <ValleyCameraRig />

        {/* Selective Bloom: dreamy cinema halation on lights & stars with zero snow/tree blowout */}
        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.08}
            luminanceSmoothing={0.3}
            intensity={0.56}
            radius={0.68}
          />
          <Vignette eskil={false} offset={0.22} darkness={0.38} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
