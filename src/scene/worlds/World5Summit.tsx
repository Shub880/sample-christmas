import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useSanctuaryStore } from '../../store/useSanctuaryStore';

export function World5Summit() {
  const unlockedCount = useSanctuaryStore((s) => s.unlockedMemories.length);
  const ringRef = useRef<THREE.Mesh>(null);
  const globeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) ringRef.current.rotation.z = t * 0.14;
    if (globeRef.current) globeRef.current.rotation.y = t * 0.35;
  });

  return (
    <group position={[0, 15.2, -246]}>
      {/* Suspended Apple Liquid-Glass Observatory Deck */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[7.8, 6.2, 0.55, 64]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={1.2}
          chromaticAberration={0.08}
          ior={1.46}
          color="#a8dcff"
        />
      </mesh>

      {/* Luminous Golden Solstice Compass Ring */}
      <mesh ref={ringRef} position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.85, 8.2, 96]} />
        <meshStandardMaterial
          color="#ffe6a3"
          emissive="#ffbd4f"
          emissiveIntensity={2.3}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* 12 Memory Light-Pillars — Each Ignites as You Discover Memories! */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const lit = i < unlockedCount;
        return (
          <group key={i} position={[Math.cos(angle) * 7.1, 1.5, Math.sin(angle) * 7.1]}>
            <mesh>
              <cylinderGeometry args={[0.08, 0.12, 2.4, 12]} />
              <meshStandardMaterial
                color={lit ? '#ffe6a3' : '#2a4060'}
                emissive={lit ? '#ffbe4f' : '#10243d'}
                emissiveIntensity={lit ? 2.8 : 0.4}
                toneMapped={false}
              />
            </mesh>
            {lit && (
              <mesh position={[0, 2.8, 0]}>
                <cylinderGeometry args={[0.03, 0.09, 4.0, 8]} />
                <meshBasicMaterial color="#ffe59e" transparent opacity={0.45} blending={THREE.AdditiveBlending} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Floating Interactive 3D Liquid-Glass Snowglobe Keepsake */}
      <Float speed={1.5} floatIntensity={0.55}>
        <group ref={globeRef} position={[0, 4.4, -1.5]}>
          <mesh>
            <sphereGeometry args={[1.65, 36, 36]} />
            <MeshTransmissionMaterial
              backside
              samples={6}
              thickness={1.4}
              chromaticAberration={0.1}
              ior={1.48}
              color="#d6f4ff"
            />
          </mesh>
          {/* Miniature Glowing Crystal Star inside the Snowglobe */}
          <mesh>
            <octahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial color="#fff3cc" emissive="#ffc454" emissiveIntensity={3.0} toneMapped={false} />
          </mesh>
          <mesh position={[0, -1.65, 0]}>
            <cylinderGeometry args={[1.1, 1.35, 0.45, 32]} />
            <meshStandardMaterial color="#c99a4a" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>
      </Float>

      <pointLight position={[0, 6.5, 4]} color="#ffe09e" intensity={28} distance={40} />
    </group>
  );
}
