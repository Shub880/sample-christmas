import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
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

  // Curved Suspension Cable Geometries flanking the Arched Bridge
  const cableGeos = useMemo(() => {
    return [-3.3, 3.3].map((x) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 6.2, -115),
        new THREE.Vector3(x, 4.1, -125),
        new THREE.Vector3(x, 4.4, -134),
        new THREE.Vector3(x, 4.1, -143),
        new THREE.Vector3(x, 6.2, -153)
      ]);
      return new THREE.TubeGeometry(curve, 64, 0.055, 8, false);
    });
  }, []);

  // 22 Arched Crystal Bridge Slats
  const bridgeSlats = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      const z = -115 - t * 38;
      const archY = 2.6 + Math.sin(t * Math.PI) * 1.15;
      return { z, archY };
    });
  }, []);

  // 60 Brass-Capped Ascending Wish Lanterns
  const lanternSeeds = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      angle: (i / 60) * Math.PI * 8,
      radius: 4.0 + (i % 8) * 1.55,
      baseY: 2.0 + (i / 60) * 28,
      speed: 0.32 + (i % 5) * 0.08,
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
        if (child.position.y > 30) child.position.y = 2.0;
        child.rotation.y = t * 0.35 + idx;
      });
    }
  });

  const brazierPositions: [number, number, number][] = [
    [-3.4, 4.2, -123],
    [3.4, 4.2, -123],
    [-3.4, 4.7, -134],
    [3.4, 4.7, -134],
    [-3.4, 4.2, -145],
    [3.4, 4.2, -145]
  ];

  return (
    <group>
      {/* Arched Crystal Suspension Bridge Slats */}
      {bridgeSlats.map((s, idx) => (
        <mesh key={idx} position={[0, s.archY, s.z]}>
          <boxGeometry args={[6.2, 0.2, 1.35]} />
          <meshPhysicalMaterial
            color="#1c1518"
            emissive="#2e160c"
            emissiveIntensity={0.65}
            metalness={0.55}
            roughness={0.18}
            clearcoat={1}
          />
        </mesh>
      ))}

      {/* Glowing Golden Suspension Cables & Towers */}
      {cableGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#ffe09e" emissive="#ffaa42" emissiveIntensity={1.9} toneMapped={false} />
        </mesh>
      ))}
      {[-115, -153].map((z) =>
        [-3.3, 3.3].map((x) => (
          <mesh key={`${z}-${x}`} position={[x, 4.6, z]}>
            <cylinderGeometry args={[0.14, 0.22, 4.6, 12]} />
            <meshStandardMaterial color="#d4a259" metalness={0.85} roughness={0.22} />
          </mesh>
        ))
      )}

      {/* Sculpted Nordic Glass-Walled Winter Pavilion perched beside the Bridge */}
      <group position={[9.2, 3.2, -136]} rotation={[0, -0.42, 0]}>
        {/* Foundation Deck */}
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[7.2, 0.5, 6.2]} />
          <meshStandardMaterial color="#241a16" roughness={0.65} metalness={0.25} />
        </mesh>
        {/* Refractive Glass Pavilion Walls */}
        <mesh position={[0, 1.9, 0]}>
          <boxGeometry args={[6.4, 3.8, 5.4]} />
          <MeshTransmissionMaterial thickness={0.6} ior={1.45} chromaticAberration={0.05} color="#ffdcb0" />
        </mesh>
        {/* Warm Interior Candlelight Hearth Core */}
        <mesh position={[0, 1.3, -0.4]}>
          <coneGeometry args={[0.75, 2.2, 16, 8, true]} />
          <shaderMaterial
            ref={(el) => {
              fireMats.current[6] = el;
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
        {/* Snow-Capped Pitched Nordic Roof */}
        <mesh position={[0, 4.9, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[5.4, 2.6, 4]} />
          <meshStandardMaterial color="#dce9f7" emissive="#1c2c44" roughness={0.55} flatShading />
        </mesh>
        <pointLight position={[0, 2.2, 0]} color="#ff9d42" intensity={26} distance={24} />
      </group>

      {/* 6 Volumetric GLSL Hearth Fire Braziers */}
      {brazierPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.45, 0.25, 0.55, 8]} />
            <meshStandardMaterial color="#3c2618" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <coneGeometry args={[0.38, 1.4, 16, 8, true]} />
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

      {/* Interactive Hearth Crystal Pedestal */}
      <mesh
        position={[0, 4.9, -138]}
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
        <octahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial color="#fff0c4" emissive="#ffb440" emissiveIntensity={3.0} toneMapped={false} />
      </mesh>

      {/* 60 Brass-Capped Ascending Wish Lanterns */}
      <group ref={lanternGroupRef} position={[0, 0, -136]}>
        {lanternSeeds.map((seed, idx) => {
          const wish = wishes[seed.wishIndex % wishes.length];
          const isH = hoveredLantern === idx;
          return (
            <group
              key={idx}
              position={[Math.cos(seed.angle) * seed.radius, seed.baseY, Math.sin(seed.angle) * seed.radius]}
              scale={isH ? 1.48 : 1}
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
              <mesh>
                <cylinderGeometry args={[0.26, 0.17, 0.56, 8]} />
                <meshStandardMaterial
                  color="#ffe5a6"
                  emissive="#ff9f2e"
                  emissiveIntensity={isH ? 3.4 : 1.95}
                  transparent
                  opacity={0.95}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[0, 0.29, 0]}>
                <torusGeometry args={[0.26, 0.024, 8, 16]} />
                <meshStandardMaterial color="#d4a052" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>

      <pointLight position={[0, 8, -134]} color="#ffae52" intensity={38} distance={46} />
    </group>
  );
}
