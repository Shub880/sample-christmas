import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WINTER_MEMORIES } from '../../data/sanctuaryContent';
import { useSanctuaryStore } from '../../store/useSanctuaryStore';
import { audioEngine } from '../../audio/AudioEngine';
import {
  godRayFragmentShader,
  godRayVertexShader,
  lightVineFragmentShader,
  lightVineVertexShader
} from '../../shaders/winterShaders';

interface Shockwave {
  id: number;
  position: THREE.Vector3;
  scale: number;
  opacity: number;
}

export function World2CathedralTree() {
  const unlockMemory = useSanctuaryStore((s) => s.unlockMemory);
  const [hoveredOrb, setHoveredOrb] = useState<number | null>(null);
  const [shockwaves, setShockwaves] = useState<Shockwave[]>([]);

  const vineMatGold = useRef<THREE.ShaderMaterial>(null);
  const vineMatCyan = useRef<THREE.ShaderMaterial>(null);
  const godRayMat = useRef<THREE.ShaderMaterial>(null);
  const crownRef = useRef<THREE.Group>(null);

  // Double-helix glowing vine geometries
  const vineGeos = useMemo(() => {
    return [0, Math.PI].map((offset) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 90; i++) {
        const t = i / 90;
        const y = 1.0 + t * 13.6;
        const r = 5.6 * (1 - t * 0.87) + 0.18;
        const a = t * Math.PI * 8.5 + offset;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.055, 8, false);
    });
  }, []);

  // 16 Interactive Harmonic Crystal Orbs
  const orbs = useMemo(() => {
    const palette = ['#ffe096', '#66f0ff', '#ff5e78', '#f8fafc'];
    return Array.from({ length: 16 }, (_, i) => {
      const t = 0.08 + (i / 15) * 0.78;
      const y = 2.0 + t * 11.0;
      const r = 5.45 * (1 - t * 0.82) + 0.25;
      const angle = i * 2.39996;
      return {
        index: i,
        position: [Math.cos(angle) * r, y, Math.sin(angle) * r] as [number, number, number],
        color: palette[i % palette.length],
        memory: WINTER_MEMORIES[i % WINTER_MEMORIES.length]
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { bass, treble } = audioEngine.getMetrics();

    if (vineMatGold.current) {
      vineMatGold.current.uniforms.uTime.value = t;
      vineMatGold.current.uniforms.uAudio.value = treble;
    }
    if (vineMatCyan.current) {
      vineMatCyan.current.uniforms.uTime.value = t + 1.5;
      vineMatCyan.current.uniforms.uAudio.value = bass;
    }
    if (godRayMat.current) {
      godRayMat.current.uniforms.uTime.value = t;
      godRayMat.current.uniforms.uBass.value = bass;
    }
    if (crownRef.current) {
      crownRef.current.rotation.y = t * 0.65;
      crownRef.current.scale.setScalar(1 + bass * 0.22);
    }

    if (shockwaves.length > 0) {
      setShockwaves((prev) =>
        prev
          .map((sw) => ({ ...sw, scale: sw.scale + delta * 5.2, opacity: sw.opacity - delta * 1.15 }))
          .filter((sw) => sw.opacity > 0.02)
      );
    }
  });

  const handleOrbClick = (orb: (typeof orbs)[number]) => {
    audioEngine.playChime(1 + (orb.index % 4) * 0.06);
    unlockMemory(orb.memory);
    setShockwaves((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), position: new THREE.Vector3(...orb.position), scale: 0.4, opacity: 1 }
    ]);
  };

  return (
    <group position={[0, 0, -74]}>
      {/* Frosted Sanctuary Island Floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[26, 64]} />
        <meshStandardMaterial color="#061422" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.8, 7.05, 96]} />
        <meshBasicMaterial color="#75f0ff" transparent opacity={0.55} />
      </mesh>

      {/* Volumetric God-Ray Pillar */}
      <mesh position={[0, 11, 0]}>
        <cylinderGeometry args={[1.4, 6.2, 24, 32, 1, true]} />
        <shaderMaterial
          ref={godRayMat}
          vertexShader={godRayVertexShader}
          fragmentShader={godRayFragmentShader}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          uniforms={{
            uTime: { value: 0 },
            uBass: { value: 0 },
            uColor: { value: new THREE.Color('#7ee8ff') }
          }}
        />
      </mesh>

      {/* Sculpted Golden-Obsidian Trunk */}
      <mesh position={[0, 6.8, 0]}>
        <cylinderGeometry args={[0.3, 0.9, 13.5, 16]} />
        <meshStandardMaterial color="#3b2c1a" emissive="#241506" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* 9 Bioluminescent Crystal Emerald Tiers */}
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        const y = 2.6 + t * 10.6;
        const r = 5.4 * (1 - t * 0.82);
        const h = 3.2 * (1 - t * 0.45);
        return (
          <mesh key={i} position={[0, y, 0]} rotation={[0, i * 0.52, 0]}>
            <coneGeometry args={[r, h, 11, 1]} />
            <meshPhysicalMaterial
              color="#0f4c54"
              emissive="#07323f"
              emissiveIntensity={0.6}
              metalness={0.18}
              roughness={0.12}
              clearcoat={1}
              transparent
              opacity={0.84}
              flatShading
            />
          </mesh>
        );
      })}

      {/* Animated GLSL Flowing Light-Vines */}
      <mesh geometry={vineGeos[0]}>
        <shaderMaterial
          ref={vineMatGold}
          vertexShader={lightVineVertexShader}
          fragmentShader={lightVineFragmentShader}
          transparent
          toneMapped={false}
          uniforms={{
            uTime: { value: 0 },
            uAudio: { value: 0 },
            uColor: { value: new THREE.Color('#ffd478') }
          }}
        />
      </mesh>
      <mesh geometry={vineGeos[1]}>
        <shaderMaterial
          ref={vineMatCyan}
          vertexShader={lightVineVertexShader}
          fragmentShader={lightVineFragmentShader}
          transparent
          toneMapped={false}
          uniforms={{
            uTime: { value: 0 },
            uAudio: { value: 0 },
            uColor: { value: new THREE.Color('#5eeeff') }
          }}
        />
      </mesh>

      {/* Interactive Playable Harmonic Crystal Orbs */}
      {orbs.map((orb) => {
        const isH = hoveredOrb === orb.index;
        return (
          <mesh
            key={orb.index}
            position={orb.position}
            scale={isH ? 1.42 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredOrb(orb.index);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredOrb(null);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleOrbClick(orb);
            }}
          >
            <sphereGeometry args={[0.3, 24, 24]} />
            <meshStandardMaterial
              color={orb.color}
              emissive={orb.color}
              emissiveIntensity={isH ? 2.6 : 1.45}
              roughness={0.1}
              metalness={0.4}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* Expanding 3D Light-Ripple Shockwaves on Orb Click */}
      {shockwaves.map((sw) => (
        <mesh key={sw.id} position={sw.position} scale={sw.scale}>
          <ringGeometry args={[0.45, 0.56, 40]} />
          <meshBasicMaterial
            color="#ffe5a3"
            transparent
            opacity={sw.opacity}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Crown Star */}
      <group ref={crownRef} position={[0, 15.6, 0]}>
        <mesh>
          <octahedronGeometry args={[0.68, 0]} />
          <meshStandardMaterial color="#fff3cc" emissive="#ffc857" emissiveIntensity={2.8} toneMapped={false} />
        </mesh>
      </group>

      <pointLight position={[0, 7, 4]} color="#5eeeff" intensity={24} distance={34} />
      <pointLight position={[0, 13, 0]} color="#ffd580" intensity={22} distance={30} />
    </group>
  );
}
