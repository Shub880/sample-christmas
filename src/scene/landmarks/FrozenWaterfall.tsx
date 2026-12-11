import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { icefallFragmentShader, icefallVertexShader } from '../../shaders/winterShaders';
import { getTerrainHeight } from '../../world/terrain';

export function FrozenWaterfall() {
  const iceUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    iceUniforms.uTime.value = state.clock.elapsedTime;
  });

  const bridgeY = useMemo(() => getTerrainHeight(30.5, -14.5), []);

  // Tapered glacial stalactite columns anchored smoothly from cliff ledge down to plunge pool
  const icicles = useMemo(
    () => [
      { pos: [35.2, 6.2, -28.6] as [number, number, number], rt: 0.95, rb: 0.42, h: 12.2 },
      { pos: [37.0, 6.8, -29.2] as [number, number, number], rt: 1.15, rb: 0.55, h: 13.6 },
      { pos: [38.7, 5.8, -28.9] as [number, number, number], rt: 0.85, rb: 0.35, h: 11.4 },
      { pos: [33.5, 4.6, -28.2] as [number, number, number], rt: 0.72, rb: 0.28, h: 9.2 }
    ],
    []
  );

  return (
    <group>
      {/* ==================== FROZEN WATERFALL CASCADE ==================== */}
      <group>
        {/* Organically Feathered Shimmering Glacial Ice Curtain (zero flat rectangle!) */}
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

        {/* Tapered Translucent Ice Columns */}
        {icicles.map((ic, i) => (
          <mesh key={i} position={ic.pos} castShadow>
            <cylinderGeometry args={[ic.rt, ic.rb, ic.h, 8]} />
            <meshPhysicalMaterial
              color="#7ecbf2"
              roughness={0.18}
              metalness={0.05}
              transmission={0.52}
              thickness={1.8}
              ior={1.31}
            />
          </mesh>
        ))}

        {/* Frozen Plunge Pool Basin */}
        <mesh position={[34.4, -0.12, -25.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[5.2, 24]} />
          <meshStandardMaterial color="#1f4d73" roughness={0.22} metalness={0.35} />
        </mesh>

        {/* Ice Grotto Crystal Cluster */}
        {[
          [33.4, 0.9, -25.2, 0.5, 0.18],
          [34.2, 0.7, -24.6, 0.38, -0.22],
          [32.6, 0.65, -24.8, 0.35, 0.32]
        ].map(([x, y, z, r, tilt], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[0, i * 0.8, tilt]}>
            <octahedronGeometry args={[r, 0]} />
            <meshStandardMaterial
              color="#8ee4ff"
              emissive="#2fa7d9"
              emissiveIntensity={1.15}
              roughness={0.18}
              metalness={0.2}
            />
          </mesh>
        ))}
        <pointLight position={[35.0, 3.8, -26.2]} color="#52c4f5" intensity={11} distance={22} decay={2} />
      </group>

      {/* ==================== ARCHED STONE FOOTBRIDGE ==================== */}
      <group position={[30.5, bridgeY + 0.6, -14.5]} rotation={[0, 0.25, 0]}>
        {Array.from({ length: 11 }, (_, i) => {
          const t = (i - 5) / 5;
          const x = t * 5.2;
          const archY = Math.cos(t * Math.PI * 0.5) * 1.45;
          const slope = -Math.sin(t * Math.PI * 0.5) * 0.28;
          return (
            <group key={i} position={[x, archY, 0]} rotation={[0, 0, slope]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.08, 0.36, 3.2]} />
                <meshStandardMaterial color="#4e5a6d" roughness={0.92} />
              </mesh>
              <mesh position={[0, 0.5, -1.48]} castShadow>
                <boxGeometry args={[1.06, 0.72, 0.24]} />
                <meshStandardMaterial color="#5c697d" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.5, 1.48]} castShadow>
                <boxGeometry args={[1.06, 0.72, 0.24]} />
                <meshStandardMaterial color="#5c697d" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.9, -1.48]}>
                <boxGeometry args={[1.04, 0.1, 0.24]} />
                <meshStandardMaterial color="#d4e4f5" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.9, 1.48]}>
                <boxGeometry args={[1.04, 0.1, 0.24]} />
                <meshStandardMaterial color="#d4e4f5" roughness={0.85} />
              </mesh>
            </group>
          );
        })}

        {/* Bridge Crest Lanterns */}
        {[-1.48, 1.48].map((lz, i) => (
          <group key={i} position={[0, 2.55, lz]}>
            <mesh position={[0, -0.35, 0]}>
              <cylinderGeometry args={[0.05, 0.06, 0.75, 6]} />
              <meshStandardMaterial color="#1f2733" metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshStandardMaterial
                color="#ffe5ad"
                emissive="#ffb652"
                emissiveIntensity={1.55}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
        <pointLight position={[0, 2.8, 0]} color="#ffb85e" intensity={10} distance={16} decay={2} />
      </group>
    </group>
  );
}
