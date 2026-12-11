import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { useValleyStore } from '../../store/useValleyStore';
import { audioEngine } from '../../audio/AudioEngine';
import { getProceduralTextures } from '../proceduralTextures';

export function StarlightObservatory() {
  const setComposerOpen = useValleyStore((s) => s.setComposerOpen);
  const domeRef = useRef<THREE.Group>(null);
  const armillaryRef = useRef<THREE.Group>(null);
  const baseY = useMemo(() => getTerrainHeight(0, -56), []);
  const tex = useMemo(() => getProceduralTextures(), []);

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
        {/* Carved Ashlar Stone Terraced Plaza */}
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[9.6, 10.6, 0.5, 36]} />
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.07} color="#7e90aa" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[9.55, 0.16, 8, 36]} />
          <meshStandardMaterial color="#d4e4f5" roughness={0.82} />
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
            <meshStandardMaterial color="#e0b254" metalness={0.85} roughness={0.24} />
          </mesh>
          {[-4.1, -1.4, 1.4, 4.1].map((px, i) => (
            <mesh key={i} position={[px, 0.65, 2.15]}>
              <cylinderGeometry args={[0.04, 0.04, 1.12, 8]} />
              <meshStandardMaterial color="#e0b254" metalness={0.85} roughness={0.24} />
            </mesh>
          ))}
        </group>

        {/* Cylindrical Ashlar Stone Observatory Tower with Cornice Rings */}
        <mesh position={[-1.4, 2.8, -1.2]} castShadow receiveShadow>
          <cylinderGeometry args={[4.15, 4.4, 4.8, 32]} />
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.09} color="#889ab5" roughness={0.88} />
        </mesh>
        <mesh position={[-1.4, 5.12, -1.2]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.26, 0.18, 8, 32]} />
          <meshStandardMaterial color="#c8dcf2" roughness={0.82} />
        </mesh>

        {/* 3D Framed Warm Observatory Windows */}
        {[-0.55, 0, 0.55].map((a, i) => (
          <group
            key={i}
            position={[-1.4 + Math.sin(a) * 4.26, 2.85, -1.2 + Math.cos(a) * 4.26]}
            rotation={[0, a, 0]}
          >
            <mesh>
              <boxGeometry args={[1.22, 1.78, 0.24]} />
              <meshStandardMaterial color="#2a3342" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.09]}>
              <boxGeometry args={[0.98, 1.5, 0.08]} />
              <meshStandardMaterial color="#ffe5ad" emissive="#ffa848" emissiveIntensity={1.48} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.1, 0.15]}>
              <boxGeometry args={[1.02, 0.08, 0.04]} />
              <meshStandardMaterial color="#242c38" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0, 0.15]}>
              <boxGeometry args={[0.07, 1.52, 0.04]} />
              <meshStandardMaterial color="#242c38" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Ribbed Patinated Copper Rotating Dome + Brass Telescope & Finder Scope */}
        <group ref={domeRef} position={[-1.4, 5.2, -1.2]}>
          <mesh castShadow>
            <sphereGeometry args={[4.15, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2f7066" metalness={0.58} roughness={0.34} />
          </mesh>
          {/* 8 Raised Bronze Structural Dome Ribs */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((ri) => (
            <mesh key={ri} rotation={[0, (ri * Math.PI) / 4, 0]}>
              <torusGeometry args={[4.18, 0.055, 6, 24, Math.PI]} />
              <meshStandardMaterial color="#c99c52" metalness={0.82} roughness={0.28} />
            </mesh>
          ))}
          {/* Brass Base Ring & Sliding Shutter Slit */}
          <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[4.18, 0.15, 8, 36]} />
            <meshStandardMaterial color="#d4a550" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Main Engraved Brass Telescope Barrel + Finder Scope */}
          <mesh position={[0, 2.2, 2.9]} rotation={[-0.68, 0, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.36, 3.6, 14]} />
            <meshStandardMaterial color="#dfb053" metalness={0.88} roughness={0.2} />
          </mesh>
          <mesh position={[0.35, 2.38, 2.85]} rotation={[-0.68, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.08, 1.8, 8]} />
            <meshStandardMaterial color="#e6be6c" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 3.32, 4.25]} rotation={[-0.68, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.25, 14]} />
            <meshStandardMaterial color="#8bd5ff" emissive="#4aa9e6" emissiveIntensity={0.75} roughness={0.1} />
          </mesh>
          {/* Floating Golden Celestial Star-Chart Ring orbiting above Dome */}
          <mesh position={[0, 3.6, 0]} rotation={[Math.PI / 2.2, 0.2, 0]}>
            <torusGeometry args={[5.15, 0.035, 8, 48]} />
            <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.25} transparent opacity={0.72} toneMapped={false} />
          </mesh>
        </group>

        {/* Intricate Rotating Golden Brass Armillary Sphere Monument with Celestial Orbs */}
        <group position={[-6.8, 0.5, 2.4]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.82, 0.96, 0.4, 12]} />
            <meshStandardMaterial map={tex.stoneMap} color="#7687a1" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <cylinderGeometry args={[0.52, 0.68, 1.5, 12]} />
            <meshStandardMaterial map={tex.stoneMap} color="#8293ad" roughness={0.88} />
          </mesh>
          <group ref={armillaryRef} position={[0, 2.8, 0]}>
            <mesh>
              <torusGeometry args={[1.22, 0.058, 8, 36]} />
              <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
              <torusGeometry args={[0.98, 0.048, 8, 32]} />
              <meshStandardMaterial color="#d4a54c" metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, -Math.PI / 4, 0]}>
              <torusGeometry args={[0.74, 0.038, 8, 28]} />
              <meshStandardMaterial color="#ffe4a6" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* 3 Celestial Planet Orbs on the Rings */}
            {[
              [1.22, 0, 0, '#78d2ff'],
              [-0.85, 0.48, 0.2, '#ffd985'],
              [0, -0.74, 0, '#ff8f70']
            ].map(([ox, oy, oz, col], oi) => (
              <mesh key={oi} position={[ox as number, oy as number, oz as number]}>
                <sphereGeometry args={[0.11, 10, 10]} />
                <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={1.1} toneMapped={false} />
              </mesh>
            ))}
            {/* Central Golden Star Core */}
            <mesh>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.6} toneMapped={false} />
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
            <cylinderGeometry args={[0.78, 0.52, 1.1, 12]} />
            <meshStandardMaterial color="#2d3542" metalness={0.7} roughness={0.38} />
          </mesh>
          <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.76, 0.07, 8, 20]} />
            <meshStandardMaterial color="#dfb053" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <sphereGeometry args={[0.45, 12, 12]} />
            <meshStandardMaterial color="#ffe09e" emissive="#ff9f3b" emissiveIntensity={1.65} toneMapped={false} />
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
            <meshStandardMaterial color="#222a36" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, 2.22, 0]}>
            <cylinderGeometry args={[0.16, 0.12, 0.34, 6]} />
            <meshStandardMaterial color="#ffe5ad" emissive="#ffb654" emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
          <mesh position={[0, 2.46, 0]}>
            <coneGeometry args={[0.22, 0.18, 6]} />
            <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
