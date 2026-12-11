import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshReflectorMaterial, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

export function World1Fjord() {
  const portalRef = useRef<THREE.Group>(null);

  // Sculpted jagged glacial cliffs flanking the fjord
  const cliffs = useMemo(() => {
    const items: { pos: [number, number, number]; scale: [number, number, number]; rotY: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 12 - Math.floor(i / 2) * 7.5;
      const x = side * (11.5 + (i % 3) * 3.5);
      items.push({
        pos: [x, 4.5 + (i % 3) * 1.8, z],
        scale: [4.5 + (i % 2) * 2.2, 10 + (i % 4) * 3.2, 4.8],
        rotY: i * 0.7
      });
    }
    return items;
  }, []);

  useFrame((state) => {
    if (portalRef.current) {
      portalRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.45) * 0.06;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* True Planar Reflective Frozen Mirror Lake */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
        <planeGeometry args={[56, 74]} />
        <MeshReflectorMaterial
          blur={[280, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={32}
          roughness={0.14}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#071224"
          metalness={0.55}
          mirror={0.65}
        />
      </mesh>

      {/* Glacial Cliff Corridor */}
      {cliffs.map((c, idx) => (
        <mesh key={idx} position={c.pos} scale={c.scale} rotation={[0, c.rotY, 0]}>
          <coneGeometry args={[1, 1.4, 6]} />
          <meshStandardMaterial
            color="#0b1830"
            emissive="#071936"
            emissiveIntensity={0.45}
            roughness={0.65}
            metalness={0.15}
            flatShading
          />
        </mesh>
      ))}

      {/* Glowing Guide Beacons along the Ice */}
      {[-4, -10, -16].map((z, idx) => (
        <group key={idx}>
          {[-4.8, 4.8].map((x) => (
            <mesh key={x} position={[x, 0.35, z]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#9cecff"
                emissive="#4ee2ff"
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Refractive Apple Liquid Glass Solstice Portal (Fly Straight Through at z = -22) */}
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.35}>
        <group ref={portalRef} position={[0, 4.6, -22]}>
          <mesh>
            <torusGeometry args={[4.4, 0.52, 32, 96]} />
            <MeshTransmissionMaterial
              backside
              samples={6}
              thickness={1.4}
              chromaticAberration={0.08}
              anisotropy={0.3}
              distortion={0.18}
              distortionScale={0.25}
              temporalDistortion={0.1}
              ior={1.45}
              color="#c8f0ff"
            />
          </mesh>

          {/* Inner Champagne Gold Halo Ring */}
          <mesh>
            <torusGeometry args={[3.88, 0.045, 16, 96]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#ffbe55"
              emissiveIntensity={2.4}
              toneMapped={false}
            />
          </mesh>

          <pointLight color="#7be8ff" intensity={18} distance={26} />
          <pointLight color="#ffd68a" intensity={12} distance={20} position={[0, 1.5, 1]} />
        </group>
      </Float>
    </group>
  );
}
