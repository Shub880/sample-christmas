import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSanctuaryStore } from '../../store/useSanctuaryStore';
import { audioEngine } from '../../audio/AudioEngine';
import { hearthFireFragmentShader, hearthFireVertexShader } from '../../shaders/winterShaders';

export function World3HearthBridge() {
  const wishes = useSanctuaryStore((s) => s.wishes);
  const setActiveWish = useSanctuaryStore((s) => s.setActiveWish);
  const setComposerOpen = useSanctuaryStore((s) => s.setComposerOpen);

  const [hoveredLantern, setHoveredLantern] = useState<number | null>(null);
  const fireMats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const lanternGroupRef = useRef<THREE.Group>(null);

  // 42 Ascending Wish Lanterns mapped over the bridge
  const lanternSeeds = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      angle: (i / 42) * Math.PI * 6,
      radius: 4.2 + (i % 7) * 1.45,
      baseY: 2.0 + (i / 42) * 24,
      speed: 0.35 + (i % 5) * 0.08,
      wishIndex: i
    }));
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    fireMats.current.forEach((m) => {
      if (m) m.uniforms.uTime.value = t;
    });

    if (lanternGroupRef.current) {
      lanternGroupRef.current.children.forEach((child, idx) => {
        const seed = lanternSeeds[idx];
        if (!seed) return;
        child.position.y += delta * seed.speed;
        if (child.position.y > 26) child.position.y = 2.0;
        child.rotation.y = t * 0.4 + idx;
      });
    }
  });

  const brazierPositions: [number, number, number][] = [
    [-3.4, 3.6, -124],
    [3.4, 3.6, -124],
    [-3.4, 3.8, -134],
    [3.4, 3.8, -134],
    [-3.4, 3.6, -144],
    [3.4, 3.6, -144]
  ];

  return (
    <group>
      {/* Glowing Glass & Gold Alpine Bridge spanning z = -116 to -152 */}
      <mesh position={[0, 2.7, -134]}>
        <boxGeometry args={[6.4, 0.35, 38]} />
        <meshPhysicalMaterial
          color="#1e1518"
          emissive="#24110a"
          metalness={0.55}
          roughness={0.22}
          clearcoat={1}
        />
      </mesh>

      {/* Luminous Champagne Bridge Rails */}
      {[-3.15, 3.15].map((x) => (
        <mesh key={x} position={[x, 3.45, -134]}>
          <boxGeometry args={[0.09, 0.09, 38]} />
          <meshStandardMaterial color="#ffd894" emissive="#ffa940" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}

      {/* 6 Animated GLSL Volumetric Hearth Fire Braziers */}
      {brazierPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.45, 0.25, 0.55, 8]} />
            <meshStandardMaterial color="#3c2618" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <coneGeometry args={[0.38, 1.35, 16, 8, true]} />
            <shaderMaterial
              ref={(el) => {
                fireMats.current[idx] = el;
              }}
              vertexShader={hearthFireVertexShader}
              fragmentShader={hearthFireFragmentShader}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
              uniforms={{ uTime: { value: 0 } }}
            />
          </mesh>
        </group>
      ))}

      {/* Interactive Hearth Crystal Pedestal (Click to Light a New Lantern) */}
      <mesh
        position={[0, 4.1, -138]}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          audioEngine.playChime(1.2);
          setComposerOpen(true);
        }}
      >
        <octahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial
          color="#fff0c4"
          emissive="#ffb440"
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Ascending River of 42 Clickable Wish Lanterns */}
      <group ref={lanternGroupRef} position={[0, 0, -136]}>
        {lanternSeeds.map((seed, idx) => {
          const wish = wishes[seed.wishIndex % wishes.length];
          const isH = hoveredLantern === idx;
          return (
            <mesh
              key={idx}
              position={[Math.cos(seed.angle) * seed.radius, seed.baseY, Math.sin(seed.angle) * seed.radius]}
              scale={isH ? 1.45 : 1}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredLantern(idx);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredLantern(null);
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                audioEngine.playChime();
                setActiveWish(wish);
              }}
            >
              <cylinderGeometry args={[0.26, 0.17, 0.56, 8]} />
              <meshStandardMaterial
                color="#ffe5a6"
                emissive="#ff9f2e"
                emissiveIntensity={isH ? 3.2 : 1.85}
                transparent
                opacity={0.94}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>

      {/* Warm Candlelight Illumination */}
      <pointLight position={[0, 7, -134]} color="#ffae52" intensity={34} distance={42} />
      <pointLight position={[0, 12, -142]} color="#ffd58c" intensity={24} distance={36} />
    </group>
  );
}
