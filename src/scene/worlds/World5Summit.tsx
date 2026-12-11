import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

export function World5Summit() {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.14;
    }
  });

  return (
    <group position={[0, 15.2, -246]}>
      {/* Suspended Starlight Summit Platform */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[7.2, 5.2, 0.8, 48]} />
        <meshPhysicalMaterial
          color="#0a162c"
          emissive="#071224"
          metalness={0.45}
          roughness={0.14}
          clearcoat={1}
        />
      </mesh>

      {/* Luminous Golden Solstice Compass Ring */}
      <mesh ref={ringRef} position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.3, 7.65, 96]} />
        <meshStandardMaterial
          color="#ffe6a3"
          emissive="#ffbd4f"
          emissiveIntensity={2.0}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Floating Crystal Monolith Keepsake Crystals */}
      {[-6.5, 6.5].map((x, idx) => (
        <Float key={idx} speed={1.4} floatIntensity={0.6}>
          <mesh position={[x, 3.6, -2]}>
            <octahedronGeometry args={[0.9, 0]} />
            <meshPhysicalMaterial
              color="#a6ecff"
              emissive="#2580a8"
              emissiveIntensity={0.9}
              roughness={0.08}
              clearcoat={1}
              transparent
              opacity={0.78}
            />
          </mesh>
        </Float>
      ))}

      <pointLight position={[0, 6, 4]} color="#ffe09e" intensity={24} distance={36} />
    </group>
  );
}
