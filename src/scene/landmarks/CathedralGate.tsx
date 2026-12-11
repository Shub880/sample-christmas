import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';

// Grand Snow-Dusted Gothic-Nordic Stone Cathedral Archway & Belfry at (0, 46)
// Framing the opening scroll approach down a 10-pillar lantern avenue into Evergreen Square!
export function CathedralGate() {
  const bellRef = useRef<THREE.Group>(null);
  const baseY = useMemo(() => getTerrainHeight(0, 46), []);

  useFrame((state) => {
    if (bellRef.current) {
      bellRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.1) * 0.14;
    }
  });

  // 10 glowing stone lantern pillars lining the avenue from the Archway to Evergreen Square
  const avenuePillars = useMemo(() => {
    const arr: [number, number, number][] = [];
    const zs = [38, 32, 26, 20, 15];
    for (const z of zs) {
      arr.push([-5.2, getTerrainHeight(-5.2, z), z]);
      arr.push([5.2, getTerrainHeight(5.2, z), z]);
    }
    return arr;
  }, []);

  return (
    <group>
      {/* ==================== CATHEDRAL STONE ARCHWAY & BELFRY ==================== */}
      <group position={[0, baseY - 0.1, 46]}>
        {/* Left & Right Massive Stone Buttress Towers */}
        {[-6.2, 6.2].map((tx, i) => (
          <group key={i} position={[tx, 0, 0]}>
            <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.9, 10.4, 3.2]} />
              <meshStandardMaterial color="#3c485c" roughness={0.92} />
            </mesh>
            {/* Snow-covered Stone Spire Caps */}
            <mesh position={[0, 12.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[2.3, 3.8, 4]} />
              <meshStandardMaterial color="#273242" roughness={0.85} />
            </mesh>
            <mesh position={[0, 12.35, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[2.18, 3.5, 4]} />
              <meshStandardMaterial color="#d8e7f8" roughness={0.82} />
            </mesh>
            {/* Tall glowing Gothic lancet window */}
            <mesh position={[0, 5.6, 1.65]}>
              <boxGeometry args={[0.72, 2.8, 0.08]} />
              <meshStandardMaterial
                color="#ffe4ad"
                emissive="#ffa848"
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 5.6, -1.65]}>
              <boxGeometry args={[0.72, 2.8, 0.08]} />
              <meshStandardMaterial
                color="#ffe4ad"
                emissive="#ffa848"
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Overhead Stone Arch Bridge & Belfry Gable */}
        <mesh position={[0, 9.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 1.65, 2.6]} />
          <meshStandardMaterial color="#465369" roughness={0.9} />
        </mesh>
        <mesh position={[0, 10.52, 0]}>
          <boxGeometry args={[10.2, 0.22, 2.5]} />
          <meshStandardMaterial color="#dbe9f8" roughness={0.84} />
        </mesh>

        {/* Central Belfry Peak & Glowing Stained-Glass Rose Window */}
        <mesh position={[0, 12.2, 0]} castShadow>
          <boxGeometry args={[4.4, 3.6, 2.2]} />
          <meshStandardMaterial color="#414e63" roughness={0.9} />
        </mesh>
        <mesh position={[0, 15.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.3, 2.6, 4]} />
          <meshStandardMaterial color="#d8e7f8" roughness={0.84} />
        </mesh>
        {/* Glowing Rose Window */}
        <mesh position={[0, 12.3, 1.15]}>
          <circleGeometry args={[1.15, 20]} />
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffb44c"
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 12.3, 1.18]}>
          <torusGeometry args={[1.15, 0.1, 8, 24]} />
          <meshStandardMaterial color="#273140" roughness={0.85} />
        </mesh>

        {/* Swinging Golden Christmas Bell beneath the Arch */}
        <group ref={bellRef} position={[0, 8.75, 0]}>
          <mesh position={[0, -0.75, 0]}>
            <cylinderGeometry args={[0.25, 0.68, 1.1, 14]} />
            <meshStandardMaterial color="#dfb053" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, -1.32, 0]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshStandardMaterial color="#ffe5a3" emissive="#ffb84d" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
        </group>

        <pointLight position={[0, 7.6, 0]} color="#ffb964" intensity={16} distance={26} decay={2} />
      </group>

      {/* ==================== 10 LANTERN AVENUE PILLARS ==================== */}
      {avenuePillars.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <boxGeometry args={[0.45, 2.3, 0.45]} />
            <meshStandardMaterial color="#3c4759" roughness={0.92} />
          </mesh>
          <mesh position={[0, 2.55, 0]}>
            <cylinderGeometry args={[0.22, 0.16, 0.42, 6]} />
            <meshStandardMaterial
              color="#ffe5ad"
              emissive="#ffb452"
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 2.86, 0]}>
            <coneGeometry args={[0.28, 0.24, 6]} />
            <meshStandardMaterial color="#212936" metalness={0.7} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
