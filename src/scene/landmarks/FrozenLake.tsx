import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { fireFragmentShader, fireVertexShader } from '../../shaders/winterShaders';
import { LAKE_CENTER, LAKE_WATER_Y, getTerrainHeight } from '../../world/terrain';
import { useValleyStore } from '../../store/useValleyStore';
import { audioEngine } from '../../audio/AudioEngine';

export function FrozenLake() {
  const triggerFireStoke = useValleyStore((s) => s.triggerFireStoke);
  const fireStokeTime = useValleyStore((s) => s.fireStokeTime);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const embersRef = useRef<THREE.Points>(null);

  const fireUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoost: { value: 0 }
    }),
    []
  );

  const firepitPos = useMemo<[number, number, number]>(() => {
    const x = 15.8;
    const z = 19.6;
    return [x, getTerrainHeight(x, z), z];
  }, []);

  const emberPos = useMemo(() => {
    const arr = new Float32Array(48 * 3);
    for (let i = 0; i < 48; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 1.1;
      arr[i * 3 + 1] = Math.random() * 4.2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 1.1;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const stokeAge = (performance.now() - fireStokeTime) / 1000;
    const boost = stokeAge >= 0 && stokeAge < 2.5 ? Math.exp(-stokeAge * 1.1) : 0;

    fireUniforms.uTime.value = t;
    fireUniforms.uBoost.value = boost;

    if (fireLightRef.current) {
      fireLightRef.current.intensity = 12 + Math.sin(t * 11) * 1.8 + boost * 10;
    }

    if (embersRef.current) {
      const pos = embersRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += (0.85 + boost * 1.4) * dt;
        pos[i] += Math.sin(t * 2 + i) * 0.22 * dt;
        if (pos[i + 1] > 4.6) {
          pos[i + 1] = 0.2;
          pos[i] = (Math.random() - 0.5) * 0.9;
          pos[i + 2] = (Math.random() - 0.5) * 0.9;
        }
      }
      embersRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const handleStoke = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    audioEngine.playChime(3);
    triggerFireStoke();
  };

  return (
    <group>
      {/* Mirror Frozen Alpine Lake Surface */}
      <mesh
        position={[LAKE_CENTER.x, LAKE_WATER_Y, LAKE_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[18.8, 48]} />
        <MeshReflectorMaterial
          mirror={0.62}
          blur={[240, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={1.35}
          roughness={0.28}
          depthScale={0.5}
          color="#173352"
          metalness={0.35}
        />
      </mesh>

      {/* ==================== WEATHERED TIMBER PIER ==================== */}
      <group position={[15.5, LAKE_WATER_Y + 0.58, 12.0]}>
        {/* Planks */}
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[i * 0.52, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.1, 2.3]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#4d3523' : '#432e1e'} roughness={0.92} />
          </mesh>
        ))}
        {/* Support Pilings */}
        {[0.5, 3.3, 6.2].map((px, i) => (
          <group key={i}>
            <mesh position={[px, -0.5, -1.0]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 1.5, 8]} />
              <meshStandardMaterial color="#302015" roughness={0.95} />
            </mesh>
            <mesh position={[px, -0.5, 1.0]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, 1.5, 8]} />
              <meshStandardMaterial color="#302015" roughness={0.95} />
            </mesh>
          </group>
        ))}
        {/* Brass Pier Lantern Post */}
        <mesh position={[6.3, 1.15, -1.0]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 2.4, 8]} />
          <meshStandardMaterial color="#2b1e15" roughness={0.9} />
        </mesh>
        <mesh position={[6.3, 2.45, -1.0]}>
          <sphereGeometry args={[0.17, 10, 10]} />
          <meshStandardMaterial
            color="#ffe5ad"
            emissive="#ffb44c"
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
        <pointLight position={[6.3, 2.3, -1.0]} color="#ffb34c" intensity={10} distance={16} decay={2} />
      </group>

      {/* ==================== MOORED SNOW-DUSTED ROWBOAT ==================== */}
      <group position={[36.2, LAKE_WATER_Y + 0.25, 16.8]} rotation={[0.04, -0.7, 0.05]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.52, 1.15]} />
          <meshStandardMaterial color="#593722" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[2.5, 0.08, 0.95]} />
          <meshStandardMaterial color="#d2e2f2" roughness={0.86} />
        </mesh>
      </group>

      {/* ==================== CLICKABLE LAKESIDE STONE FIREPIT ==================== */}
      <group position={firepitPos} onClick={handleStoke}>
        {/* Ring of Fieldstones */}
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.05, 0.22, Math.sin(a) * 1.05]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial color="#3c4654" roughness={0.95} />
            </mesh>
          );
        })}
        {/* Crossed Logs */}
        <mesh position={[0, 0.22, 0]} rotation={[0.25, 0.4, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.13, 1.4, 7]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[-0.2, 1.9, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.13, 1.35, 7]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.96} />
        </mesh>
        {/* Volumetric Crossed GLSL Flame Planes */}
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ry, i) => (
          <mesh key={i} position={[0, 1.05, 0]} rotation={[0, ry, 0]}>
            <planeGeometry args={[1.35, 1.85, 8, 12]} />
            <shaderMaterial
              vertexShader={fireVertexShader}
              fragmentShader={fireFragmentShader}
              uniforms={fireUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        ))}
        {/* Rising Sparks */}
        <points ref={embersRef} position={[0, 0.4, 0]}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[emberPos, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.14} color="#ffbe63" transparent opacity={0.85} depthWrite={false} />
        </points>
        <pointLight ref={fireLightRef} position={[0, 1.5, 0]} color="#ff8e36" intensity={12} distance={20} decay={2} />
      </group>
    </group>
  );
}
