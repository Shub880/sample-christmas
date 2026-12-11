import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { fireFragmentShader, fireVertexShader } from '../../shaders/winterShaders';
import { LAKE_CENTER, LAKE_WATER_Y, getTerrainHeight } from '../../world/terrain';
import { useValleyStore } from '../../store/useValleyStore';
import { audioEngine } from '../../audio/AudioEngine';
import { getProceduralTextures } from '../proceduralTextures';

export function FrozenLake() {
  const triggerFireStoke = useValleyStore((s) => s.triggerFireStoke);
  const fireStokeTime = useValleyStore((s) => s.fireStokeTime);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const embersRef = useRef<THREE.Points>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  const fireUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBoost: { value: 0 }
    }),
    []
  );

  // Sculpted curved wooden clinker rowboat hull
  const boatHullGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.55, 0);
    shape.quadraticCurveTo(-0.9, 0.68, 0, 0.72);
    shape.quadraticCurveTo(0.9, 0.68, 1.55, 0);
    shape.quadraticCurveTo(0.9, -0.68, 0, -0.72);
    shape.quadraticCurveTo(-0.9, -0.68, -1.55, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.46,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  // 18 Natural Snow-Dusted Shoreline Boulders framing Mirror Lake organically
  const shorelineRocks = useMemo(() => {
    const list: { pos: [number, number, number]; scale: [number, number, number]; rot: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.18;
      // Leave clear gap around the pier (west side)
      if (Math.abs(a - Math.PI) < 0.42) continue;
      const r = 17.8 + ((i * 7) % 3) * 0.65;
      const x = LAKE_CENTER.x + Math.cos(a) * r;
      const z = LAKE_CENTER.z + Math.sin(a) * r;
      const y = LAKE_WATER_Y + 0.12;
      const sx = 0.85 + (i % 3) * 0.48;
      const sy = 0.45 + (i % 2) * 0.32;
      const sz = 0.8 + ((i + 1) % 3) * 0.42;
      list.push({ pos: [x, y, z], scale: [sx, sy, sz], rot: a * 1.7 });
    }
    return list;
  }, []);

  const firepitPos = useMemo<[number, number, number]>(() => {
    const x = 15.8;
    const z = 19.6;
    return [x, getTerrainHeight(x, z), z];
  }, []);

  const emberPos = useMemo(() => {
    const arr = new Float32Array(56 * 3);
    for (let i = 0; i < 56; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 1.1;
      arr[i * 3 + 1] = Math.random() * 4.2;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 1.1;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const stokeAge = (performance.now() - fireStokeTime) / 1000;
    const boost = stokeAge >= 0 && stokeAge < 2.5 ? Math.exp(-stokeAge * 1.1) : 0;

    fireUniforms.uTime.value = t;
    fireUniforms.uBoost.value = boost;

    if (fireLightRef.current) {
      fireLightRef.current.intensity = 13 + Math.sin(t * 11) * 1.8 + boost * 10;
    }

    if (embersRef.current) {
      const pos = embersRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] += (0.85 + boost * 1.4) * dt;
        pos[i] += Math.sin(t * 2 + i) * 0.22 * dt;
        if (pos[i + 1] > 4.6) {
          pos[i + 1] = 0.2;
          pos[i] = (Math.random() - 0.5) * 0.9;
          pos[i + 2] = (Math.random() - 0.5) * 0.9;
        }
      }
      embersRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const handleStoke = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    audioEngine.playChime(3);
    triggerFireStoke();
  };

  return (
    <group>
      {/* Mirror Frozen Alpine Lake Surface with Glacial Ice-Fracture Texture */}
      <mesh
        position={[LAKE_CENTER.x, LAKE_WATER_Y, LAKE_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[18.8, 56]} />
        <MeshReflectorMaterial
          map={tex.iceCrackMap}
          mirror={0.68}
          blur={[180, 70]}
          resolution={256}
          mixBlur={0.75}
          mixStrength={1.55}
          roughness={0.2}
          depthScale={0.45}
          color="#4c84b3"
          metalness={0.32}
        />
      </mesh>

      {/* Organic Snow-Capped Shoreline Boulders */}
      {shorelineRocks.map((rk, i) => (
        <group key={i} position={rk.pos} rotation={[0, rk.rot, 0]} scale={rk.scale}>
          <mesh castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial map={tex.stoneMap} color="#586a82" roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.32, 0]} scale={[0.88, 0.55, 0.88]} receiveShadow>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#dceaf9" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* 2 Glowing Ice-Lantern Floats on the Frozen Lake */}
      {[
        [27.5, LAKE_WATER_Y + 0.16, 10.5],
        [33.0, LAKE_WATER_Y + 0.16, 21.0]
      ].map(([lx, ly, lz], i) => (
        <group key={i} position={[lx, ly, lz]}>
          <mesh>
            <cylinderGeometry args={[0.42, 0.48, 0.14, 10]} />
            <meshStandardMaterial color="#422a1b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.18, 0.14, 0.36, 6]} />
            <meshStandardMaterial color="#ffe8ad" emissive="#ffb852" emissiveIntensity={1.65} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* ==================== WEATHERED TIMBER PIER WITH RAILINGS & HARBOR LANTERN ==================== */}
      <group position={[15.5, LAKE_WATER_Y + 0.58, 12.0]}>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[i * 0.52, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.11, 2.35]} />
            <meshStandardMaterial map={tex.timberMap} color={i % 2 === 0 ? '#8c6142' : '#7a5438'} roughness={0.9} />
          </mesh>
        ))}
        {[-1.08, 1.08].map((bz, i) => (
          <mesh key={i} position={[3.38, -0.06, bz]}>
            <boxGeometry args={[7.4, 0.14, 0.14]} />
            <meshStandardMaterial color="#422a1b" roughness={0.92} />
          </mesh>
        ))}
        {[0.5, 3.3, 6.2].map((px, i) => (
          <group key={i}>
            {[-1.05, 1.05].map((pz, k) => (
              <group key={k} position={[px, 0, pz]}>
                <mesh position={[0, -0.35, 0]} castShadow>
                  <cylinderGeometry args={[0.12, 0.14, 1.85, 8]} />
                  <meshStandardMaterial color="#382417" roughness={0.95} />
                </mesh>
                <mesh position={[0, 0.58, 0]}>
                  <cylinderGeometry args={[0.13, 0.13, 0.08, 8]} />
                  <meshStandardMaterial color="#dceaf9" roughness={0.82} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
        <mesh position={[3.35, 0.45, -1.05]}>
          <boxGeometry args={[5.8, 0.07, 0.07]} />
          <meshStandardMaterial color="#593c26" roughness={0.9} />
        </mesh>
        <mesh position={[6.3, 1.2, -1.05]} castShadow>
          <cylinderGeometry args={[0.065, 0.085, 2.5, 8]} />
          <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
        </mesh>
        <mesh position={[6.3, 2.48, -0.82]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.55, 6]} />
          <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
        </mesh>
        <mesh position={[6.3, 2.28, -0.58]}>
          <cylinderGeometry args={[0.18, 0.13, 0.38, 6]} />
          <meshStandardMaterial color="#ffe7b0" emissive="#ffb852" emissiveIntensity={1.65} toneMapped={false} />
        </mesh>
        <mesh position={[6.3, 2.52, -0.58]}>
          <coneGeometry args={[0.24, 0.2, 6]} />
          <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
        </mesh>
        <pointLight position={[6.3, 2.2, -0.58]} color="#ffb552" intensity={12} distance={18} decay={2} />
      </group>

      {/* ==================== SCULPTED WOODEN CLINKER ROWBOAT WITH OARS & BOW LANTERN ==================== */}
      <group position={[36.2, LAKE_WATER_Y + 0.48, 16.8]} rotation={[0.03, -0.7, 0.04]}>
        <mesh geometry={boatHullGeo} castShadow receiveShadow>
          <meshStandardMaterial map={tex.timberMap} bumpMap={tex.timberBump} bumpScale={0.05} color="#8a5634" roughness={0.84} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[2.1, 0.08, 0.92]} />
          <meshStandardMaterial color="#3d2415" roughness={0.92} />
        </mesh>
        {[-0.65, 0, 0.65].map((bx, i) => (
          <mesh key={i} position={[bx, 0.06, 0]} castShadow>
            <boxGeometry args={[0.32, 0.07, 1.15]} />
            <meshStandardMaterial map={tex.timberMap} color="#9e6742" roughness={0.86} />
          </mesh>
        ))}
        {[-0.28, 0.28].map((oz, i) => (
          <group key={i} position={[-0.1, 0.14, oz]} rotation={[0, i === 0 ? 0.14 : -0.14, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, 2.25, 6]} />
              <meshStandardMaterial color="#b58052" roughness={0.82} />
            </mesh>
            <mesh position={[-1.08, 0, 0]}>
              <boxGeometry args={[0.45, 0.03, 0.14]} />
              <meshStandardMaterial color="#c48d5c" roughness={0.8} />
            </mesh>
          </group>
        ))}
        <mesh position={[0.92, 0.05, 0]}>
          <sphereGeometry args={[0.36, 10, 8]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.84} />
        </mesh>
        <mesh position={[1.38, 0.24, 0]}>
          <cylinderGeometry args={[0.12, 0.09, 0.26, 6]} />
          <meshStandardMaterial color="#ffe8b0" emissive="#ffba52" emissiveIntensity={1.7} toneMapped={false} />
        </mesh>
        <mesh position={[1.38, 0.42, 0]}>
          <coneGeometry args={[0.16, 0.14, 6]} />
          <meshStandardMaterial color="#212936" metalness={0.8} roughness={0.35} />
        </mesh>
        <pointLight position={[1.45, 0.55, 0]} color="#ffb856" intensity={8} distance={12} decay={2} />
      </group>

      {/* ==================== CLICKABLE LAKESIDE STONE FIREPIT & LOG BENCH ==================== */}
      <group position={firepitPos} onClick={handleStoke}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.08, 0.24, Math.sin(a) * 1.08]} castShadow receiveShadow>
              <dodecahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial map={tex.stoneMap} color="#68788f" roughness={0.95} />
            </mesh>
          );
        })}
        {/* Split Log Sitting Bench by the Fire */}
        <mesh position={[-1.9, 0.34, 0.9]} rotation={[0, 0.45, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 2.2, 8]} />
          <meshStandardMaterial map={tex.timberMap} color="#784f32" roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.22, 0]} rotation={[0.25, 0.4, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.13, 1.45, 7]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.96} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[-0.2, 1.9, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.13, 1.4, 7]} />
          <meshStandardMaterial color="#2a1a10" roughness={0.96} />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((ry, i) => (
          <mesh key={i} position={[0, 1.05, 0]} rotation={[0, ry, 0]}>
            <planeGeometry args={[1.35, 1.85, 8, 12]} />
            <shaderMaterial
              vertexShader={fireVertexShader}
              fragmentShader={fireFragmentShader}
              uniforms={fireUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        ))}
        <points ref={embersRef} position={[0, 0.4, 0]}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[emberPos, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.14} color="#ffbe63" transparent opacity={0.85} depthWrite={false} />
        </points>
        <pointLight ref={fireLightRef} position={[0, 1.5, 0]} color="#ff8e36" intensity={13} distance={22} decay={2} />
      </group>
    </group>
  );
}
