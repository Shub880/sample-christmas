import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

export function PineShrine() {
  const baseY = useMemo(() => getTerrainHeight(-32, -38), []);
  const charmsRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  useFrame((state) => {
    if (!charmsRef.current) return;
    const t = state.clock.elapsedTime;
    charmsRef.current.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * 1.9 + i * 0.7) * 0.14;
    });
  });

  return (
    <group position={[-32, baseY - 0.1, -38]} rotation={[0, 0.55, 0]}>
      {/* ==================== SCULPTED TIMBER WISHING ARCHWAY ==================== */}
      <group>
        {/* Left & Right Stone-Base Cedar Pillars */}
        {[-2.35, 2.35].map((px, i) => (
          <group key={i} position={[px, 0, 0]}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.44, 0.72, 10]} />
              <meshStandardMaterial map={tex.stoneMap} color="#7687a1" roughness={0.92} />
            </mesh>
            <mesh position={[0, 2.65, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.21, 0.25, 4.7, 12]} />
              <meshStandardMaterial map={tex.timberMap} color="#7d3b2b" roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Lower Crossbeam & Upturned Flared Upper Kasagi Beam */}
        <mesh position={[0, 4.25, 0]} castShadow>
          <boxGeometry args={[5.9, 0.28, 0.32]} />
          <meshStandardMaterial map={tex.timberMap} color="#7d3b2b" roughness={0.82} />
        </mesh>
        <mesh position={[0, 4.95, 0]} castShadow>
          <boxGeometry args={[6.9, 0.38, 0.54]} />
          <meshStandardMaterial color="#421f18" roughness={0.82} />
        </mesh>
        {/* Upturned Flared End Tips */}
        {[-3.6, 3.6].map((tx, i) => (
          <mesh key={i} position={[tx, 5.08, 0]} rotation={[0, 0, tx > 0 ? 0.24 : -0.24]} castShadow>
            <boxGeometry args={[0.75, 0.32, 0.52]} />
            <meshStandardMaterial color="#421f18" roughness={0.82} />
          </mesh>
        ))}
        {/* Snow Crest on Archway */}
        <mesh position={[0, 5.22, 0]}>
          <boxGeometry args={[6.8, 0.16, 0.5]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.8} />
        </mesh>

        {/* Central Inscribed Plaque */}
        <mesh position={[0, 4.6, 0.22]}>
          <boxGeometry args={[0.72, 0.82, 0.12]} />
          <meshStandardMaterial color="#241610" roughness={0.8} />
        </mesh>

        {/* Fluttering Paper Wish Charms */}
        <group ref={charmsRef} position={[0, 4.1, 0]}>
          {[-1.7, -1.05, -0.35, 0.35, 1.05, 1.7].map((cx, i) => (
            <mesh key={i} position={[cx, -0.45, 0]}>
              <boxGeometry args={[0.18, 0.65, 0.03]} />
              <meshStandardMaterial color="#fff3de" emissive="#ffd18a" emissiveIntensity={0.42} roughness={0.75} />
            </mesh>
          ))}
        </group>

        {/* Hanging Warm Brass Shrine Lanterns */}
        {[-2.35, 2.35].map((lx, i) => (
          <group key={i} position={[lx, 3.82, 0.48]}>
            <mesh>
              <cylinderGeometry args={[0.16, 0.12, 0.36, 6]} />
              <meshStandardMaterial color="#ffe7b0" emissive="#ffb04a" emissiveIntensity={1.55} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <coneGeometry args={[0.22, 0.18, 6]} />
              <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
            </mesh>
          </group>
        ))}
        <pointLight position={[0, 3.8, 0.6]} color="#ffb55c" intensity={10} distance={18} decay={2} />
      </group>

      {/* ==================== SCULPTED CRYSTALLINE FROST STAG IN CLEARING ==================== */}
      <group position={[-2.2, 0, -4.8]} rotation={[0, 0.6, 0]}>
        <mesh position={[0, 0.18, 0]} receiveShadow>
          <cylinderGeometry args={[1.55, 1.85, 0.36, 16]} />
          <meshStandardMaterial color="#cfe0f4" roughness={0.84} />
        </mesh>
        {/* Sculpted Capsule Torso */}
        <mesh position={[0, 1.58, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.36, 1.1, 8, 12]} />
          <meshPhysicalMaterial
            color="#a9dbf7"
            emissive="#2d72a3"
            emissiveIntensity={0.48}
            roughness={0.14}
            metalness={0.18}
            transmission={0.5}
            thickness={1.2}
          />
        </mesh>
        {/* Graceful Arching Neck & Head */}
        <mesh position={[0, 2.24, 0.66]} rotation={[0.38, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.26, 0.98, 10]} />
          <meshPhysicalMaterial color="#b7e2fa" emissive="#2d72a3" emissiveIntensity={0.48} roughness={0.16} />
        </mesh>
        <mesh position={[0, 2.7, 0.94]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.3, 0.56]} />
          <meshPhysicalMaterial color="#c8ecff" emissive="#3888c2" emissiveIntensity={0.55} roughness={0.14} />
        </mesh>
        {/* Multi-Tined Glowing Crystalline Antlers */}
        {[-0.22, 0.22].map((ax, i) => (
          <group key={i} position={[ax, 3.12, 0.84]} rotation={[0, 0, ax > 0 ? -0.44 : 0.44]}>
            <mesh>
              <cylinderGeometry args={[0.028, 0.045, 0.96, 6]} />
              <meshStandardMaterial color="#e8f6ff" emissive="#68c6ff" emissiveIntensity={1.25} toneMapped={false} />
            </mesh>
            <mesh position={[ax > 0 ? 0.18 : -0.18, 0.18, 0.06]} rotation={[0, 0, ax > 0 ? -0.62 : 0.62]}>
              <cylinderGeometry args={[0.02, 0.03, 0.48, 6]} />
              <meshStandardMaterial color="#e8f6ff" emissive="#68c6ff" emissiveIntensity={1.25} toneMapped={false} />
            </mesh>
            <mesh position={[ax > 0 ? -0.1 : 0.1, 0.36, 0.12]} rotation={[0.35, 0, ax > 0 ? 0.45 : -0.45]}>
              <cylinderGeometry args={[0.018, 0.025, 0.38, 6]} />
              <meshStandardMaterial color="#e8f6ff" emissive="#68c6ff" emissiveIntensity={1.25} toneMapped={false} />
            </mesh>
          </group>
        ))}
        {/* 4 Graceful Legs */}
        {[
          [-0.22, 0.78, 0.58],
          [0.22, 0.78, 0.58],
          [-0.22, 0.78, -0.58],
          [0.22, 0.78, -0.58]
        ].map((lp, i) => (
          <mesh key={i} position={lp as [number, number, number]} castShadow>
            <cylinderGeometry args={[0.06, 0.075, 1.28, 8]} />
            <meshPhysicalMaterial color="#a6daf7" roughness={0.18} />
          </mesh>
        ))}
        <pointLight position={[0, 2.5, 0.8]} color="#68c6ff" intensity={7} distance={12} decay={2} />
      </group>
    </group>
  );
}
