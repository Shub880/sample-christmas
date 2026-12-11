import { scrollState } from '../../store/scrollState';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

// Peak-Detailed Victorian-Winter Lakeside Crystal Carousel Rotunda at (52, 20)
export function CrystalCarousel() {
  const spinRef = useRef<THREE.Group>(null);
  const steedsRef = useRef<THREE.Group>(null);
  const baseY = useMemo(() => getTerrainHeight(52, 20), []);
  const tex = useMemo(() => getProceduralTextures(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = scrollState.progress;
    const act5Boost =
      THREE.MathUtils.smoothstep(p, 0.45, 0.53) * (1 - THREE.MathUtils.smoothstep(p, 0.6, 0.68));
    if (spinRef.current) {
      spinRef.current.rotation.y += Math.min(delta, 0.05) * (0.28 + act5Boost * 0.48);
    }
    if (steedsRef.current) {
      steedsRef.current.children.forEach((child, i) => {
        child.position.y = 1.32 + Math.sin(t * (2.1 + act5Boost * 0.6) + i * 1.05) * (0.28 + act5Boost * 0.08);
      });
    }
  });

  const pillars = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 4.35, 0, Math.sin(a) * 4.35] as [number, number, number];
    });
  }, []);

  const marqueeBulbs = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => {
      const a = (i / 32) * Math.PI * 2;
      return [Math.cos(a) * 4.92, 5.18, Math.sin(a) * 4.92] as [number, number, number];
    });
  }, []);

  return (
    <group position={[52, baseY - 0.1, 20]}>
      {/* Stepped Carved Stone & Marble Octagonal Platform */}
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <cylinderGeometry args={[5.75, 6.1, 0.44, 24]} />
        <meshStandardMaterial map={tex.stoneMap} color="#7687a1" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.56, 0]} receiveShadow>
        <cylinderGeometry args={[5.15, 5.38, 0.26, 24]} />
        <meshStandardMaterial map={tex.cobbleMap} color="#b4c8e0" roughness={0.8} />
      </mesh>
      {/* Brass Floor Rim */}
      <mesh position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.9, 0.06, 8, 32]} />
        <meshStandardMaterial color="#e0b254" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* 8 Frosted Crystal Columns with Brass Plinths & Capitals */}
      {pillars.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 0.34, 10]} />
            <meshStandardMaterial color="#d4a54c" metalness={0.85} roughness={0.26} />
          </mesh>
          <mesh position={[0, 2.85, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 4.1, 12]} />
            <meshPhysicalMaterial
              color="#c8ebff"
              roughness={0.12}
              metalness={0.08} transparent opacity={0.76} clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 4.86, 0]}>
            <cylinderGeometry args={[0.28, 0.2, 0.26, 10]} />
            <meshStandardMaterial color="#d4a54c" metalness={0.85} roughness={0.26} />
          </mesh>
        </group>
      ))}

      {/* Ornate Baroque Crimson & Gold Fascia Ring */}
      <mesh position={[0, 5.18, 0]} castShadow>
        <cylinderGeometry args={[4.85, 4.95, 0.62, 24]} />
        <meshStandardMaterial color="#8f1e2c" roughness={0.52} />
      </mesh>
      <mesh position={[0, 4.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.95, 0.075, 8, 32]} />
        <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 5.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.88, 0.075, 8, 32]} />
        <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* 32 Warm Glowing Marquee Fascia Bulbs */}
      {marqueeBulbs.map((bp, i) => (
        <mesh key={i} position={bp}>
          <sphereGeometry args={[0.085, 8, 8]} />
          <meshStandardMaterial color="#ffe8b0" emissive="#ffc054" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}

      {/* Striped Victorian-Winter Scalloped Tent Canopy */}
      <mesh position={[0, 6.72, 0]} castShadow>
        <coneGeometry args={[5.0, 2.55, 24]} />
        <meshStandardMaterial map={tex.carouselCanopyMap} roughness={0.68} />
      </mesh>
      {/* Ornate Multi-Tier Golden Spire Finial */}
      <mesh position={[0, 8.15, 0]}>
        <cylinderGeometry args={[0.12, 0.36, 0.48, 12]} />
        <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, 8.65, 0]}>
        <octahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.55} toneMapped={false} />
      </mesh>

      {/* Spinning Inner Carousel Platform, Mirror Column & 6 Sculpted Bobbing Reindeer Steeds */}
      <group ref={spinRef} position={[0, 0.72, 0]}>
        {/* Polished Wooden Deck */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[4.15, 4.15, 0.08, 24]} />
          <meshStandardMaterial map={tex.timberMap} color="#7d5336" roughness={0.65} />
        </mesh>
        {/* Mirrored & Gilded Center Column */}
        <mesh position={[0, 2.15, 0]}>
          <cylinderGeometry args={[0.58, 0.72, 4.2, 12]} />
          <meshStandardMaterial color="#d9aa4e" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0, 3.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.15, 0.06, 8, 24]} />
          <meshStandardMaterial color="#ffe8b0" emissive="#ffc054" emissiveIntensity={1.25} toneMapped={false} />
        </mesh>

        {/* Brass Poles */}
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 2.85, 2.15, Math.sin(a) * 2.85]}>
              <cylinderGeometry args={[0.045, 0.045, 4.2, 8]} />
              <meshStandardMaterial color="#e8c16b" metalness={0.9} roughness={0.2} />
            </mesh>
          );
        })}

        {/* 6 Sculpted Prancing Winter Reindeer / Carousel Steeds */}
        <group ref={steedsRef}>
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            const x = Math.cos(a) * 2.85;
            const z = Math.sin(a) * 2.85;
            const bodyCol = i % 2 === 0 ? '#f0e2c8' : '#d6a956';
            const saddleCol = i % 2 === 0 ? '#9e2030' : '#1b5944';
            return (
              <group key={i} position={[x, 1.32, z]} rotation={[0, -a, 0]}>
                {/* Sculpted Torso */}
                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.22, 0.65, 6, 10]} />
                  <meshStandardMaterial color={bodyCol} metalness={0.35} roughness={0.35} />
                </mesh>
                {/* Velvet Saddle Blanket */}
                <mesh position={[0, 0.14, 0]}>
                  <boxGeometry args={[0.48, 0.16, 0.44]} />
                  <meshStandardMaterial color={saddleCol} roughness={0.62} />
                </mesh>
                {/* Arching Neck */}
                <mesh position={[0, 0.34, 0.38]} rotation={[0.48, 0, 0]}>
                  <cylinderGeometry args={[0.1, 0.16, 0.56, 8]} />
                  <meshStandardMaterial color={bodyCol} metalness={0.35} roughness={0.35} />
                </mesh>
                {/* Sculpted Head */}
                <mesh position={[0, 0.56, 0.56]} rotation={[0.22, 0, 0]}>
                  <boxGeometry args={[0.2, 0.2, 0.36]} />
                  <meshStandardMaterial color={bodyCol} metalness={0.35} roughness={0.35} />
                </mesh>
                {/* Twin Golden Antlers */}
                {[-0.1, 0.1].map((ax, ai) => (
                  <mesh key={ai} position={[ax, 0.78, 0.52]} rotation={[0, 0, ax > 0 ? -0.45 : 0.45]}>
                    <cylinderGeometry args={[0.018, 0.025, 0.36, 5]} />
                    <meshStandardMaterial color="#f2c96d" metalness={0.9} roughness={0.2} />
                  </mesh>
                ))}
                {/* 4 Prancing Legs */}
                {[
                  [-0.14, -0.34, 0.28, -0.35],
                  [0.14, -0.34, 0.28, -0.35],
                  [-0.14, -0.34, -0.28, 0.35],
                  [0.14, -0.34, -0.28, 0.35]
                ].map(([lx, ly, lz, rx], li) => (
                  <mesh key={li} position={[lx, ly, lz]} rotation={[rx, 0, 0]}>
                    <cylinderGeometry args={[0.04, 0.03, 0.55, 6]} />
                    <meshStandardMaterial color={bodyCol} roughness={0.4} />
                  </mesh>
                ))}
              </group>
            );
          })}
        </group>
      </group>

      {/* Warm Central Chandelier Glow */}
      <pointLight position={[0, 4.2, 0]} color="#ffbe68" intensity={22} distance={38} decay={2} />
    </group>
  );
}
