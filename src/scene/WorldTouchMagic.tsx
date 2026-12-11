import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { LAKE_CENTER, LAKE_WATER_Y } from '../world/terrain';
import { scrollState } from '../store/scrollState';
import { audioEngine } from '../audio/AudioEngine';

interface IceRipple {
  id: number;
  x: number;
  z: number;
  born: number;
}

interface ClickFirework {
  id: number;
  pos: [number, number, number];
  color: string;
  born: number;
}

const FW_PALETTE = ['#ffd97d', '#6ef2c4', '#ff8aa8', '#8ad8ff'];

function RippleRing({ ripple }: { ripple: IceRipple }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const age = state.clock.elapsedTime - ripple.born;
    const u = THREE.MathUtils.clamp(age / 1.8, 0, 1);
    const scale = 0.4 + u * 6.5;
    ref.current.scale.set(scale, scale, 1);
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = (1 - u) * (1 - u) * 0.72;
  });
  return (
    <mesh ref={ref} position={[ripple.x, LAKE_WATER_Y + 0.08, ripple.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.78, 1.0, 32]} />
      <meshBasicMaterial
        color="#a6e8ff"
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

function SkyFireworkBurst({ burst }: { burst: ClickFirework }) {
  const groupRef = useRef<THREE.Group>(null);
  const dirs = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const elev = ((i % 3) - 1) * 0.55;
      out.push([Math.cos(a) * Math.cos(elev), Math.sin(elev) + 0.2, Math.sin(a) * Math.cos(elev)]);
    }
    return out;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const age = state.clock.elapsedTime - burst.born;
    const u = THREE.MathUtils.clamp(age / 1.65, 0, 1);
    const expand = 1 - Math.pow(1 - u, 3);
    const radius = expand * 7.2;
    const fade = Math.sin(u * Math.PI) * (1 - u * 0.35);
    groupRef.current.children.forEach((child, i) => {
      const [dx, dy, dz] = dirs[i];
      child.position.set(dx * radius, dy * radius - u * u * 2.4, dz * radius);
      child.scale.setScalar(Math.max(0.001, fade * 0.34));
    });
  });

  return (
    <group ref={groupRef} position={burst.pos}>
      {dirs.map((_, i) => (
        <mesh key={i}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial
            color={burst.color}
            transparent
            opacity={0.95}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Awwwards Signature Interactions + @react-three/drei Sparkles:
 * 1. Cursor-Tracked 3D Winter Firefly Wisp floating ahead of the camera
 * 2. @react-three/drei Sparkles around hero landmarks (Grand Tree, Mirror Lake, Frost Stag, Observatory)
 * 3. Click Mirror Lake -> expanding luminous ice ripple ring + crystal chime
 * 4. Click Night Sky -> instant custom festive firework burst
 */
export function WorldTouchMagic() {
  const { camera, clock } = useThree();
  const wispRef = useRef<THREE.Group>(null);
  const wispTarget = useMemo(() => new THREE.Vector3(), []);
  const wispDir = useMemo(() => new THREE.Vector3(), []);
  const rayVec = useMemo(() => new THREE.Vector3(), []);

  const [ripples, setRipples] = useState<IceRipple[]>([]);
  const [bursts, setBursts] = useState<ClickFirework[]>([]);
  const nextId = useRef(1);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Cursor-tracked 3D Winter Firefly Wisp (follows pointer smoothly in 3D space)
    if (wispRef.current) {
      rayVec.set(scrollState.mouseX, -scrollState.mouseY, 0.5).unproject(camera);
      wispDir.copy(rayVec).sub(camera.position).normalize();
      wispTarget.copy(camera.position).addScaledVector(wispDir, 11.5);
      wispTarget.y += Math.sin(t * 2.4) * 0.16;
      wispRef.current.position.lerp(wispTarget, 1 - Math.exp(-8.5 * dt));
      wispRef.current.rotation.y = t * 1.8;
    }
  });

  const handleLakeClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const now = clock.getElapsedTime();
    const id = nextId.current++;
    audioEngine.playChime(id % 8);
    setRipples((prev) => [...prev.filter((r) => now - r.born < 1.8), { id, x: e.point.x, z: e.point.z, born: now }]);
  };

  const handleSkyClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const now = clock.getElapsedTime();
    const id = nextId.current++;
    audioEngine.playChime((id + 3) % 8);
    const color = FW_PALETTE[id % FW_PALETTE.length];
    const pt = e.point;
    setBursts((prev) => [
      ...prev.filter((b) => now - b.born < 1.7),
      { id, pos: [pt.x, Math.max(22, pt.y), pt.z], color, born: now }
    ]);
  };

  return (
    <group>
      {/* Cursor-Tracked Glowing Winter Firefly Wisp (zero extra pointLights!) */}
      <group ref={wispRef}>
        <mesh>
          <sphereGeometry args={[0.095, 10, 10]} />
          <meshBasicMaterial color="#fff3c4" transparent opacity={0.92} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.24, 10, 10]} />
          <meshBasicMaterial color="#9ae2ff" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
        <mesh position={[0.22, 0.12, 0]}>
          <octahedronGeometry args={[0.042, 0]} />
          <meshBasicMaterial color="#ffd98a" transparent opacity={0.78} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* @react-three/drei Sparkles across hero landmarks for crystalline winter magic */}
      <Sparkles count={70} scale={[16, 16, 16]} position={[0, 7.5, 0]} size={2.4} speed={0.35} opacity={0.72} color="#ffe399" />
      <Sparkles count={55} scale={[24, 5, 20]} position={[LAKE_CENTER.x, LAKE_WATER_Y + 2.2, LAKE_CENTER.z]} size={2.0} speed={0.28} opacity={0.65} color="#a8e6ff" />
      <Sparkles count={45} scale={[14, 9, 14]} position={[-34, 5.2, -42]} size={2.2} speed={0.3} opacity={0.7} color="#7ce2ff" />
      <Sparkles count={60} scale={[28, 14, 24]} position={[0, 22, -52]} size={2.6} speed={0.4} opacity={0.72} color="#ffdba0" />

      {/* Invisible interactive hit disc on Mirror Lake for click ripples */}
      <mesh
        position={[LAKE_CENTER.x, LAKE_WATER_Y + 0.04, LAKE_CENTER.z]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={handleLakeClick}
      >
        <circleGeometry args={[18.2, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Invisible high-altitude sky dome band for click-to-launch fireworks */}
      <mesh position={[0, 42, -52]} onClick={handleSkyClick}>
        <planeGeometry args={[120, 44]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Active luminous ice ripples */}
      {ripples.map((r) => (
        <RippleRing key={r.id} ripple={r} />
      ))}

      {/* Active user-clicked sky fireworks */}
      {bursts.map((b) => (
        <SkyFireworkBurst key={b.id} burst={b} />
      ))}
    </group>
  );
}
