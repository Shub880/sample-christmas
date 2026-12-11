import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { useValleyStore } from '../../store/useValleyStore';
import { audioEngine } from '../../audio/AudioEngine';

export function StarlightObservatory() {
  const setComposerOpen = useValleyStore((s) => s.setComposerOpen);
  const domeRef = useRef<THREE.Group>(null);
  const armillaryRef = useRef<THREE.Group>(null);
  const baseY = useMemo(() => getTerrainHeight(0, -56), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (domeRef.current) {
      domeRef.current.rotation.y = Math.sin(t * 0.14) * 0.45;
    }
    if (armillaryRef.current) {
      armillaryRef.current.rotation.y = t * 0.32;
      armillaryRef.current.rotation.x = Math.sin(t * 0.25) * 0.22;
    }
  });

  const trailLanterns = useMemo(() => {
    const coords: [number, number][] = [
      [-2.8, -42],
      [2.8, -36],
      [-2.8, -29],
      [2.8, -22],
      [-2.8, -16]
    ];
    return coords.map(([x, z]) => [x, getTerrainHeight(x, z), z] as [number, number, number]);
  }, []);

  return (
    <group>
      {/* ==================== OBSERVATORY SUMMIT COMPLEX ==================== */}
      <group position={[0, baseY - 0.1, -56]}>
        {/* Stone Terraced Plaza */}
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[9.6, 10.5, 0.5, 32]} />
          <meshStandardMaterial color="#424e63" roughness={0.9} />
        </mesh>

        {/* Panoramic Apple Liquid-Glass Overlook Balcony */}
        <group position={[0, 0.55, 7.6]}>
          <mesh receiveShadow>
            <boxGeometry args={[8.4, 0.22, 4.4]} />
            <meshPhysicalMaterial
              color="#9bc4e8"
              roughness={0.14}
              metalness={0.1}
              transmission={0.62}
              thickness={0.6}
              ior={1.45}
            />
          </mesh>
          <mesh position={[0, 0.65, 2.15]}>
            <boxGeometry args={[8.4, 1.05, 0.08]} />
            <meshPhysicalMaterial
              color="#c8e3ff"
              roughness={0.08}
              transmission={0.78}
              thickness={0.15}
              transparent
              opacity={0.75}
            />
          </mesh>
          <mesh position={[0, 1.2, 2.15]}>
            <boxGeometry args={[8.5, 0.07, 0.12]} />
            <meshStandardMaterial color="#cfa55b" metalness={0.8} roughness={0.28} />
          </mesh>
        </group>

        {/* Cylindrical Stone Observatory Tower */}
        <mesh position={[-1.4, 2.8, -1.2]} castShadow receiveShadow>
          <cylinderGeometry args={[4.1, 4.35, 4.8, 28]} />
          <meshStandardMaterial color="#4c596e" roughness={0.88} />
        </mesh>

        {/* 3D Framed Warm Observatory Windows */}
        {[-0.55, 0, 0.55].map((a, i) => (
          <group
            key={i}
            position={[-1.4 + Math.sin(a) * 4.22, 2.85, -1.2 + Math.cos(a) * 4.22]}
            rotation={[0, a, 0]}
          >
            <mesh>
              <boxGeometry args={[1.18, 1.72, 0.22]} />
              <meshStandardMaterial color="#2a3342" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.09]}>
              <boxGeometry args={[0.96, 1.48, 0.08]} />
              <meshStandardMaterial
                color="#ffe4ad"
                emissive="#ffa848"
                emissiveIntensity={1.45}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0.1, 0.14]}>
              <boxGeometry args={[1.0, 0.08, 0.04]} />
              <meshStandardMaterial color="#242c38" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Patinated Copper Rotating Dome + Brass Telescope */}
        <group ref={domeRef} position={[-1.4, 5.2, -1.2]}>
          <mesh castShadow>
            <sphereGeometry args={[4.15, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#347068" metalness={0.55} roughness={0.36} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <torusGeometry args={[4.16, 0.14, 8, 32]} />
            <meshStandardMaterial color="#c49550" metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0, 2.2, 2.9]} rotation={[-0.68, 0, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 3.4, 12]} />
            <meshStandardMaterial color="#cfa153" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, 3.25, 4.18]} rotation={[-0.68, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.25, 12]} />
            <meshStandardMaterial color="#8bd5ff" emissive="#4aa9e6" emissiveIntensity={0.65} roughness={0.1} />
          </mesh>
        </group>

        {/* Rotating Golden Brass Armillary Sphere Monument */}
        <group position={[-6.8, 0.5, 2.4]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.72, 1.7, 10]} />
            <meshStandardMaterial color="#3d495c" roughness={0.9} />
          </mesh>
          <group ref={armillaryRef} position={[0, 2.75, 0]}>
            <mesh>
              <torusGeometry args={[1.15, 0.055, 8, 32]} />
              <meshStandardMaterial color="#dfb053" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
              <torusGeometry args={[0.92, 0.045, 8, 28]} />
              <meshStandardMaterial color="#cfa04c" metalness={0.85} roughness={0.24} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, -Math.PI / 4, 0]}>
              <torusGeometry args={[0.68, 0.035, 8, 24]} />
              <meshStandardMaterial color="#ffe4a6" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial color="#ffe5ad" emissive="#ffbe52" emissiveIntensity={1.55} toneMapped={false} />
            </mesh>
          </group>
        </group>

        {/* Clickable Wish Lantern Launch Brazier */}
        <group
          position={[5.4, 0.5, 3.6]}
          onClick={(e) => {
            e.stopPropagation();
            audioEngine.playChime(5);
            setComposerOpen(true);
          }}
        >
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.75, 0.52, 1.1, 10]} />
            <meshStandardMaterial color="#2d3542" metalness={0.65} roughness={0.42} />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <sphereGeometry args={[0.45, 12, 12]} />
            <meshStandardMaterial
              color="#ffe09e"
              emissive="#ff9f3b"
              emissiveIntensity={1.65}
              toneMapped={false}
            />
          </mesh>
          <pointLight position={[0, 1.8, 0]} color="#ffa645" intensity={12} distance={18} decay={2} />
        </group>

        <pointLight position={[-1.4, 3.2, 4.5]} color="#ffba6b" intensity={12} distance={24} decay={2} />
      </group>

      {/* ==================== HILLSIDE TRAIL LANTERNS ==================== */}
      {trailLanterns.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 2.1, 6]} />
            <meshStandardMaterial color="#222a36" metalness={0.65} roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.22, 0]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial
              color="#ffe5ad"
              emissive="#ffb654"
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
