import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { icefallFragmentShader, icefallVertexShader } from '../../shaders/winterShaders';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

export function FrozenWaterfall() {
  const iceUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const tex = useMemo(() => getProceduralTextures(), []);

  useFrame((state) => {
    iceUniforms.uTime.value = state.clock.elapsedTime;
  });

  const bridgeY = useMemo(() => getTerrainHeight(30.5, -14.5), []);

  const icicles = useMemo(
    () => [
      { pos: [35.2, 6.2, -28.6] as [number, number, number], rt: 0.95, rb: 0.42, h: 12.2 },
      { pos: [37.0, 6.8, -29.2] as [number, number, number], rt: 1.15, rb: 0.55, h: 13.6 },
      { pos: [38.7, 5.8, -28.9] as [number, number, number], rt: 0.85, rb: 0.35, h: 11.4 },
      { pos: [33.5, 4.6, -28.2] as [number, number, number], rt: 0.72, rb: 0.28, h: 9.2 },
      { pos: [36.1, 7.6, -29.0] as [number, number, number], rt: 0.62, rb: 0.22, h: 11.8 }
    ],
    []
  );

  return (
    <group>
      {/* ==================== FROZEN WATERFALL CASCADE ==================== */}
      <group>
        <mesh position={[36.2, 6.6, -28.5]} rotation={[0.14, -0.35, 0]}>
          <planeGeometry args={[8.4, 14.2, 16, 24]} />
          <shaderMaterial
            vertexShader={icefallVertexShader}
            fragmentShader={icefallFragmentShader}
            uniforms={iceUniforms}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {icicles.map((ic, i) => (
          <mesh key={i} position={ic.pos} castShadow>
            <cylinderGeometry args={[ic.rt, ic.rb, ic.h, 8]} />
            <meshPhysicalMaterial
              color="#86d2f7"
              roughness={0.14}
              metalness={0.06}
              transmission={0.58}
              thickness={1.8}
              ior={1.31}
            />
          </mesh>
        ))}

        {/* Frozen Plunge Pool Basin with Ice-Crack Texture */}
        <mesh position={[34.4, -0.12, -25.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[5.4, 28]} />
          <meshStandardMaterial map={tex.iceCrackMap} color="#4d94c7" roughness={0.18} metalness={0.35} />
        </mesh>

        {/* Ice Grotto Crystal Stalagmite Clusters */}
        {[
          [33.4, 0.95, -25.2, 0.55, 0.18],
          [34.2, 0.72, -24.6, 0.42, -0.22],
          [32.6, 0.68, -24.8, 0.38, 0.32],
          [36.5, 0.88, -25.8, 0.48, -0.16],
          [37.4, 0.62, -25.1, 0.35, 0.25]
        ].map(([x, y, z, r, tilt], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0, i * 0.8, tilt]}>
            <octahedronGeometry args={[r, 0]} />
            <meshStandardMaterial
              color="#96e8ff"
              emissive="#32b0e6"
              emissiveIntensity={1.2}
              roughness={0.16}
              metalness={0.2}
            />
          </mesh>
        ))}
        <pointLight position={[35.0, 3.8, -26.2]} color="#52c4f5" intensity={12} distance={24} decay={2} />
      </group>

      {/* ==================== ARCHED ASHLAR STONE FOOTBRIDGE ==================== */}
      <group position={[30.5, bridgeY + 0.6, -14.5]} rotation={[0, 0.25, 0]}>
        {Array.from({ length: 11 }, (_, i) => {
          const t = (i - 5) / 5;
          const x = t * 5.2;
          const archY = Math.cos(t * Math.PI * 0.5) * 1.45;
          const slope = -Math.sin(t * Math.PI * 0.5) * 0.28;
          return (
            <group key={i} position={[x, archY, 0]} rotation={[0, 0, slope]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.08, 0.38, 3.25]} />
                <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.07} color="#7c8ea8" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.5, -1.48]} castShadow>
                <boxGeometry args={[1.06, 0.74, 0.26]} />
                <meshStandardMaterial map={tex.stoneMap} color="#8a9cb6" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.5, 1.48]} castShadow>
                <boxGeometry args={[1.06, 0.74, 0.26]} />
                <meshStandardMaterial map={tex.stoneMap} color="#8a9cb6" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.92, -1.48]}>
                <boxGeometry args={[1.04, 0.12, 0.28]} />
                <meshStandardMaterial color="#dceaf9" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.92, 1.48]}>
                <boxGeometry args={[1.04, 0.12, 0.28]} />
                <meshStandardMaterial color="#dceaf9" roughness={0.82} />
              </mesh>
            </group>
          );
        })}

        {/* Ornate Wrought-Iron Bridge Crest Lanterns */}
        {[-1.48, 1.48].map((lz, i) => (
          <group key={i} position={[0, 2.55, lz]}>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[0.05, 0.065, 0.78, 8]} />
              <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.16, 0.12, 0.34, 6]} />
              <meshStandardMaterial color="#ffe7b0" emissive="#ffb852" emissiveIntensity={1.58} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <coneGeometry args={[0.22, 0.18, 6]} />
              <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
            </mesh>
          </group>
        ))}
        <pointLight position={[0, 2.8, 0]} color="#ffb85e" intensity={11} distance={18} decay={2} />
      </group>
    </group>
  );
}
