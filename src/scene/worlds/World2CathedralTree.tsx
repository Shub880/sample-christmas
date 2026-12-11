import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { WINTER_MEMORIES } from '../../data/sanctuaryContent';
import { useSanctuaryStore } from '../../store/useSanctuaryStore';
import { audioEngine } from '../../audio/AudioEngine';
import {
  godRayFragmentShader,
  godRayVertexShader,
  lightVineFragmentShader,
  lightVineVertexShader,
  particleTreeFragmentShader,
  particleTreeVertexShader
} from '../../shaders/winterShaders';

interface Shockwave {
  id: number;
  position: THREE.Vector3;
  scale: number;
  opacity: number;
}

const TREE_PARTICLES = 16000;

export function World2CathedralTree() {
  const unlockMemory = useSanctuaryStore((s) => s.unlockMemory);
  const [hoveredOrb, setHoveredOrb] = useState<number | null>(null);
  const [shockwaves, setShockwaves] = useState<Shockwave[]>([]);

  const treeShaderRef = useRef<THREE.ShaderMaterial>(null);
  const vineMatGold = useRef<THREE.ShaderMaterial>(null);
  const vineMatCyan = useRef<THREE.ShaderMaterial>(null);
  const godRayMat = useRef<THREE.ShaderMaterial>(null);
  const crownRef = useRef<THREE.Group>(null);

  // 16,000-Particle Sculpted Bioluminescent Christmas Tree (ZERO CONES!)
  const { positions, colors, scales, phases } = useMemo(() => {
    const pos = new Float32Array(TREE_PARTICLES * 3);
    const col = new Float32Array(TREE_PARTICLES * 3);
    const sc = new Float32Array(TREE_PARTICLES);
    const ph = new Float32Array(TREE_PARTICLES);

    const cEmerald = new THREE.Color('#19d4b8');
    const cSapphire = new THREE.Color('#48b8ff');
    const cGold = new THREE.Color('#ffe094');
    const cSnow = new THREE.Color('#f0f9ff');

    for (let i = 0; i < TREE_PARTICLES; i++) {
      // Sculpt organic sweeping bough silhouette using layered harmonic radius
      const h = Math.pow(Math.random(), 0.78); // More density near the lush base
      const y = 0.8 + h * 14.2;
      const tierWave = Math.sin(h * Math.PI * 10.0) * 0.38;
      const maxR = Math.max(0.15, (5.8 * (1 - h * 0.92)) + tierWave * (1 - h * 0.6));

      // Place particles mostly on sweeping spiral branches + outer stardust shell
      const spiralArm = (i % 7) * ((Math.PI * 2) / 7);
      const angle = spiralArm + h * Math.PI * 6.5 + (Math.random() - 0.5) * 0.95;
      const r = maxR * (0.45 + 0.55 * Math.pow(Math.random(), 0.35));

      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = y + (Math.random() - 0.5) * 0.25;
      pos[i * 3 + 2] = Math.sin(angle) * r;

      const pick = Math.random();
      const c =
        pick > 0.84 ? cGold : pick > 0.68 ? cSnow : pick > 0.34 ? cEmerald : cSapphire;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      sc[i] = pick > 0.84 ? 1.45 + Math.random() * 1.1 : 0.65 + Math.random() * 0.95;
      ph[i] = Math.random();
    }

    return { positions: pos, colors: col, scales: sc, phases: ph };
  }, []);

  // Triple-Helix Flowing Silk Light-Ribbons spiraling up the Aetheric Tree
  const vineGeos = useMemo(() => {
    return [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((offset) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const y = 0.9 + t * 14.1;
        const r = 5.95 * (1 - t * 0.89) + 0.22;
        const a = t * Math.PI * 9.0 + offset;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.048, 8, false);
    });
  }, []);

  // 16 Interactive Refractive Harmonic Orbs
  const orbs = useMemo(() => {
    const palette = ['#ffe096', '#66f0ff', '#ff5e78', '#f8fafc'];
    return Array.from({ length: 16 }, (_, i) => {
      const t = 0.08 + (i / 15) * 0.78;
      const y = 2.0 + t * 11.2;
      const r = 5.6 * (1 - t * 0.82) + 0.3;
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

    if (treeShaderRef.current) {
      treeShaderRef.current.uniforms.uTime.value = t;
      treeShaderRef.current.uniforms.uBass.value = bass;
      treeShaderRef.current.uniforms.uTreble.value = treble;
    }
    if (vineMatGold.current) {
      vineMatGold.current.uniforms.uTime.value = t;
      vineMatGold.current.uniforms.uAudio.value = treble;
    }
    if (vineMatCyan.current) {
      vineMatCyan.current.uniforms.uTime.value = t + 1.8;
      vineMatCyan.current.uniforms.uAudio.value = bass;
    }
    if (godRayMat.current) {
      godRayMat.current.uniforms.uTime.value = t;
      godRayMat.current.uniforms.uBass.value = bass;
    }
    if (crownRef.current) {
      crownRef.current.rotation.y = t * 0.65;
      crownRef.current.scale.setScalar(1 + bass * 0.25);
    }

    if (shockwaves.length > 0) {
      setShockwaves((prev) =>
        prev
          .map((sw) => ({ ...sw, scale: sw.scale + delta * 5.8, opacity: sw.opacity - delta * 1.1 }))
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
      {/* Luminous Frosted Cathedral Sanctuary Pedestal */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[28, 64]} />
        <meshStandardMaterial color="#051320" roughness={0.32} metalness={0.42} />
      </mesh>
      {[6.8, 10.2, 14.5].map((r, i) => (
        <mesh key={i} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.14, 96]} />
          <meshBasicMaterial
            color={i === 0 ? '#ffe099' : '#6ef0ff'}
            transparent
            opacity={0.5 - i * 0.12}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Volumetric God-Ray Pillar */}
      <mesh position={[0, 11.5, 0]}>
        <cylinderGeometry args={[1.4, 6.4, 25, 32, 1, true]} />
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

      {/* 16,000-Particle GPU Sculpted Bioluminescent Christmas Tree */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
          <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={treeShaderRef}
          vertexShader={particleTreeVertexShader}
          fragmentShader={particleTreeFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          uniforms={{
            uTime: { value: 0 },
            uBass: { value: 0 },
            uTreble: { value: 0 }
          }}
        />
      </points>

      {/* Floating Liquid-Glass Sanctuary Rings circling the Tree */}
      {[4.5, 9.2].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2 + (idx === 0 ? 0.08 : -0.08), 0, 0]}>
          <torusGeometry args={[6.4 - idx * 1.8, 0.12, 24, 96]} />
          <MeshTransmissionMaterial
            thickness={0.8}
            chromaticAberration={0.08}
            ior={1.45}
            color="#c2f0ff"
          />
        </mesh>
      ))}

      {/* Triple-Helix Flowing Silk Light-Ribbons */}
      <mesh geometry={vineGeos[0]}>
        <shaderMaterial
          ref={vineMatGold}
          vertexShader={lightVineVertexShader}
          fragmentShader={lightVineFragmentShader}
          transparent
          toneMapped={false}
          uniforms={{ uTime: { value: 0 }, uAudio: { value: 0 }, uColor: { value: new THREE.Color('#ffd478') } }}
        />
      </mesh>
      <mesh geometry={vineGeos[1]}>
        <shaderMaterial
          ref={vineMatCyan}
          vertexShader={lightVineVertexShader}
          fragmentShader={lightVineFragmentShader}
          transparent
          toneMapped={false}
          uniforms={{ uTime: { value: 0 }, uAudio: { value: 0 }, uColor: { value: new THREE.Color('#5eeeff') } }}
        />
      </mesh>
      <mesh geometry={vineGeos[2]}>
        <shaderMaterial
          vertexShader={lightVineVertexShader}
          fragmentShader={lightVineFragmentShader}
          transparent
          toneMapped={false}
          uniforms={{ uTime: { value: 2.1 }, uAudio: { value: 0.2 }, uColor: { value: new THREE.Color('#fff2c6') } }}
        />
      </mesh>

      {/* 16 Interactive Playable Harmonic Crystal Orbs */}
      {orbs.map((orb) => {
        const isH = hoveredOrb === orb.index;
        return (
          <mesh
            key={orb.index}
            position={orb.position}
            scale={isH ? 1.48 : 1}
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
            <sphereGeometry args={[0.32, 24, 24]} />
            <meshStandardMaterial
              color={orb.color}
              emissive={orb.color}
              emissiveIntensity={isH ? 3.2 : 1.75}
              roughness={0.08}
              metalness={0.35}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* Expanding 3D Shockwaves */}
      {shockwaves.map((sw) => (
        <mesh key={sw.id} position={sw.position} scale={sw.scale}>
          <ringGeometry args={[0.45, 0.58, 48]} />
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

      {/* Crown Diamond Star */}
      <group ref={crownRef} position={[0, 15.8, 0]}>
        <mesh>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color="#fff4cc" emissive="#ffcb57" emissiveIntensity={3.2} toneMapped={false} />
        </mesh>
        <mesh rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color="#fff4cc" emissive="#ffcb57" emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
      </group>

      <pointLight position={[0, 7, 4]} color="#5eeeff" intensity={26} distance={38} />
      <pointLight position={[0, 13, 0]} color="#ffd580" intensity={24} distance={34} />
    </group>
  );
}
