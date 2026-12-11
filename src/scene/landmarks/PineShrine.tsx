import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';

export function PineShrine() {
  const baseY = useMemo(() => getTerrainHeight(-32, -38), []);
  const charmsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!charmsRef.current) return;
    const t = state.clock.elapsedTime;
    charmsRef.current.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * 1.9 + i * 0.7) * 0.14;
    });
  });

  return (
    <group position={[-32, baseY - 0.1, -38]} rotation={[0, 0.55, 0]}>
      {/* ==================== TIMBER WISHING ARCHWAY ==================== */}
      <group>
        {/* Left & Right Pillars */}
        {[-2.35, 2.35].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.42, 0.7, 8]} />
              <meshStandardMaterial color="#3c4654" roughness={0.95} />
            </mesh>
            <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.2, 0.24, 4.6, 10]} />
              <meshStandardMaterial color="#4a281d" roughness={0.86} />
            </mesh>
          </group>
        ))}

        {/* Upper Crossbeams */}
        <mesh position={[0, 4.3, 0]} castShadow>
          <boxGeometry args={[5.8, 0.28, 0.32]} />
          <meshStandardMaterial color="#4a281d" roughness={0.86} />
        </mesh>
        <mesh position={[0, 4.95, 0]} castShadow>
          <boxGeometry args={[6.6, 0.36, 0.52]} />
          <meshStandardMaterial color="#3b1f16" roughness={0.84} />
        </mesh>
        {/* Snow Crest on Archway */}
        <mesh position={[0, 5.2, 0]}>
          <boxGeometry args={[6.4, 0.16, 0.48]} />
          <meshStandardMaterial color="#d8e7f8" roughness={0.82} />
        </mesh>

        {/* Fluttering Paper Wish Charms */}
        <group ref={charmsRef} position={[0, 4.1, 0]}>
          {[-1.6, -0.95, -0.32, 0.32, 0.95, 1.6].map((cx, i) => (
            <mesh key={i} position={[cx, -0.45, 0]}>
              <boxGeometry args={[0.18, 0.62, 0.03]} />
              <meshStandardMaterial
                color="#fff3de"
                emissive="#ffd18a"
                emissiveIntensity={0.35}
                roughness={0.75}
              />
            </mesh>
          ))}
        </group>

        {/* Hanging Warm Brass Lanterns */}
        {[-2.35, 2.35].map((lx, i) => (
          <mesh key={i} position={[lx, 3.85, 0.45]}>
            <cylinderGeometry args={[0.16, 0.12, 0.35, 6]} />
            <meshStandardMaterial
              color="#ffe5ad"
              emissive="#ffae4a"
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        ))}
        <pointLight position={[0, 3.8, 0.6]} color="#ffb55c" intensity={9} distance={16} decay={2} />
      </group>

      {/* ==================== SCULPTED FROST STAG IN CLEARING ==================== */}
      <group position={[-2.2, 0, -4.8]} rotation={[0, 0.6, 0]}>
        {/* Pedestal Snow Mound */}
        <mesh position={[0, 0.18, 0]} receiveShadow>
          <cylinderGeometry args={[1.5, 1.8, 0.36, 12]} />
          <meshStandardMaterial color="#c8daf0" roughness={0.85} />
        </mesh>
        {/* Body */}
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[0.68, 0.72, 1.65]} />
          <meshPhysicalMaterial
            color="#a9dbf7"
            emissive="#2d6e9e"
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.15}
            transmission={0.45}
            thickness={1.2}
          />
        </mesh>
        {/* Neck & Head */}
        <mesh position={[0, 2.22, 0.65]} rotation={[0.35, 0, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.26, 0.95, 7]} />
          <meshPhysicalMaterial color="#b7e2fa" emissive="#2d6e9e" emissiveIntensity={0.45} roughness={0.18} />
        </mesh>
        <mesh position={[0, 2.68, 0.92]} castShadow>
          <boxGeometry args={[0.32, 0.32, 0.56]} />
          <meshPhysicalMaterial color="#c6ebff" emissive="#3882b8" emissiveIntensity={0.5} roughness={0.15} />
        </mesh>
        {/* Antlers */}
        {[-0.22, 0.22].map((ax, i) => (
          <group key={i} position={[ax, 3.08, 0.84]} rotation={[0, 0, ax > 0 ? -0.42 : 0.42]}>
            <mesh>
              <cylinderGeometry args={[0.03, 0.045, 0.85, 5]} />
              <meshStandardMaterial
                color="#e8f6ff"
                emissive="#68c6ff"
                emissiveIntensity={1.2}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[ax > 0 ? 0.16 : -0.16, 0.16, 0.05]} rotation={[0, 0, ax > 0 ? -0.6 : 0.6]}>
              <cylinderGeometry args={[0.02, 0.03, 0.42, 5]} />
              <meshStandardMaterial
                color="#e8f6ff"
                emissive="#68c6ff"
                emissiveIntensity={1.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
        {/* 4 Legs */}
        {[
          [-0.22, 0.78, 0.58],
          [0.22, 0.78, 0.58],
          [-0.22, 0.78, -0.58],
          [0.22, 0.78, -0.58]
        ].map((lp, i) => (
          <mesh key={i} position={lp as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 1.25, 6]} />
            <meshPhysicalMaterial color="#9fd4f2" roughness={0.22} />
          </mesh>
        ))}
        <pointLight position={[0, 2.5, 0.8]} color="#68c6ff" intensity={6} distance={11} decay={2} />
      </group>
    </group>
  );
}
