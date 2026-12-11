import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';

// Frosted Glass & Gold Lakeside Winter Rotunda + Illuminated Holiday Carousel at (52, 20)
export function CrystalCarousel() {
  const spinRef = useRef<THREE.Group>(null);
  const baseY = useMemo(() => getTerrainHeight(52, 20), []);

  useFrame((state) => {
    if (spinRef.current) {
      spinRef.current.rotation.y = state.clock.elapsedTime * 0.28;
    }
  });

  const pillars = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2] as [number, number, number];
    });
  }, []);

  return (
    <group position={[52, baseY - 0.1, 20]}>
      {/* Stepped Marble & Snow Octagonal Platform */}
      <mesh position={[0, 0.28, 0]} receiveShadow>
        <cylinderGeometry args={[5.4, 5.8, 0.56, 16]} />
        <meshStandardMaterial color="#465469" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.62, 0]} receiveShadow>
        <cylinderGeometry args={[4.8, 5.0, 0.18, 16]} />
        <meshStandardMaterial color="#d2e3f5" roughness={0.8} />
      </mesh>

      {/* 8 Frosted Crystal & Brass Columns */}
      {pillars.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 2.7, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 4.2, 10]} />
            <meshPhysicalMaterial
              color="#bfe4ff"
              roughness={0.14}
              metalness={0.1}
              transmission={0.6}
              thickness={0.5}
            />
          </mesh>
          {/* Warm Crown Bulb on each column */}
          <mesh position={[0, 4.85, 0]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#ffe5ad" emissive="#ffb652" emissiveIntensity={1.55} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Domed Glass & Crimson-Gold Carousel Canopy */}
      <mesh position={[0, 5.15, 0]} castShadow>
        <cylinderGeometry args={[4.6, 4.9, 0.45, 16]} />
        <meshStandardMaterial color="#8c2330" roughness={0.6} />
      </mesh>
      <mesh position={[0, 6.4, 0]} castShadow>
        <coneGeometry args={[4.7, 2.2, 16]} />
        <meshStandardMaterial color="#d7e6f8" roughness={0.82} />
      </mesh>
      {/* Golden Spire Finial */}
      <mesh position={[0, 7.85, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial color="#ffe5a3" emissive="#ffbe52" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>

      {/* Spinning Inner Golden Carousel Ring & Glowing Chandelier */}
      <group ref={spinRef} position={[0, 0.72, 0]}>
        <mesh position={[0, 2.1, 0]}>
          <cylinderGeometry args={[0.45, 0.55, 4.2, 12]} />
          <meshStandardMaterial color="#cfa04e" metalness={0.82} roughness={0.26} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          const x = Math.cos(a) * 2.75;
          const z = Math.sin(a) * 2.75;
          return (
            <group key={i} position={[x, 0, z]}>
              <mesh position={[0, 2.1, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 4.2, 6]} />
                <meshStandardMaterial color="#e6be6c" metalness={0.85} roughness={0.22} />
              </mesh>
              {/* Stylized Golden Winter Steed / Sleigh Ornament */}
              <mesh position={[0, 1.35 + (i % 2) * 0.35, 0]} rotation={[0, -a, 0]}>
                <boxGeometry args={[0.5, 0.65, 1.15]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? '#e6c278' : '#b82a38'}
                  metalness={0.55}
                  roughness={0.32}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Warm Central Chandelier Glow */}
      <pointLight position={[0, 3.6, 0]} color="#ffba64" intensity={16} distance={24} decay={2} />
    </group>
  );
}
