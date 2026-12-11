import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '../../audio/AudioEngine';
import { useValleyStore } from '../../store/useValleyStore';
import { scrollState } from '../../store/scrollState';

interface BaubleInfo {
  pos: [number, number, number];
  color: string;
  scale: number;
}

export function GrandSquare() {
  const triggerTreePulse = useValleyStore((s) => s.triggerTreePulse);
  const treePulseTime = useValleyStore((s) => s.treePulseTime);
  const starRef = useRef<THREE.Group>(null);
  const fairyRef = useRef<THREE.InstancedMesh>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);

  // 280 spiral fairy light bulbs wrapped naturally along the bough silhouette
  const fairyLights = useMemo(() => {
    const pts: { pos: THREE.Vector3; hNorm: number; phase: number }[] = [];
    const total = 280;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const y = 1.9 + t * 12.2;
      const radius = (1 - t * 0.92) * 4.55 + Math.sin(t * 32.0) * 0.16;
      const angle = t * Math.PI * 2 * 14.5;
      pts.push({
        pos: new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
        hNorm: t,
        phase: Math.random() * Math.PI * 2
      });
    }
    return pts;
  }, []);

  // Delicate spiraling golden light-ribbon geometry coiling around the Grand Tree
  const ribbonGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const y = 1.8 + t * 12.1;
      const r = (1 - t * 0.91) * 4.72;
      const a = t * Math.PI * 2 * 5.5;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 160, 0.032, 6, false);
  }, []);

  // 72 glossy glass baubles
  const baubles = useMemo<BaubleInfo[]>(() => {
    const palette = ['#c42537', '#e6b85c', '#d5e3f5', '#2e63a3', '#de603c'];
    const list: BaubleInfo[] = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 72; i++) {
      const t = 0.05 + rand() * 0.84;
      const y = 2.0 + t * 11.6;
      const r = (1 - t * 0.9) * 4.48 + 0.1;
      const a = rand() * Math.PI * 2;
      list.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        color: palette[i % palette.length],
        scale: 0.16 + rand() * 0.08
      });
    }
    return list;
  }, []);

  // 18 wrapped gift boxes around the base
  const gifts = useMemo(() => {
    const colors = ['#a62130', '#1d5443', '#d4a346', '#2a4c80', '#943c56'];
    const arr: { pos: [number, number, number]; size: [number, number, number]; rot: number; color: string }[] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + (i % 2) * 0.12;
      const r = 3.1 + (i % 3) * 0.65;
      const w = 0.55 + (i % 3) * 0.18;
      const h = 0.45 + ((i + 1) % 3) * 0.2;
      const d = 0.55 + ((i + 2) % 2) * 0.22;
      arr.push({
        pos: [Math.cos(a) * r, h / 2 + 0.08, Math.sin(a) * r],
        size: [w, h, d],
        rot: a + 0.4,
        color: colors[i % colors.length]
      });
    }
    return arr;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!fairyRef.current) return;
    fairyLights.forEach((f, i) => {
      dummy.position.copy(f.pos);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      fairyRef.current!.setMatrixAt(i, dummy.matrix);
      fairyRef.current!.setColorAt(i, colorObj.setRGB(1.48, 1.08, 0.5));
    });
    fairyRef.current.instanceMatrix.needsUpdate = true;
    if (fairyRef.current.instanceColor) fairyRef.current.instanceColor.needsUpdate = true;
  }, [fairyLights, dummy, colorObj]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { bass } = audioEngine.getMetrics();
    const pulseAge = (performance.now() - treePulseTime) / 1000;
    const pulseActive = pulseAge >= 0 && pulseAge < 2.2;

    // Scroll-choreographed upward fairy-light ignition wave during Act 1 -> Act 2!
    const p = scrollState.progress;
    const igniteHeight = THREE.MathUtils.clamp((p - 0.06) / 0.16, 0.32, 1.25);

    if (starRef.current) {
      starRef.current.rotation.y = t * 0.4 + p * 6.0;
      const starScale = 0.85 + THREE.MathUtils.smoothstep(igniteHeight, 0.85, 1.1) * 0.25 + bass * 0.12;
      starRef.current.scale.setScalar(starScale);
    }

    if (ribbonRef.current) {
      ribbonRef.current.rotation.y = t * 0.12 + p * 2.5;
    }

    if (fairyRef.current) {
      for (let i = 0; i < fairyLights.length; i++) {
        const f = fairyLights[i];
        const lit = THREE.MathUtils.smoothstep(igniteHeight, f.hNorm - 0.08, f.hNorm + 0.05);
        const crest = Math.exp(-Math.pow((f.hNorm - igniteHeight) * 9.0, 2)) * 0.65;
        const twinkle = 0.8 + 0.2 * Math.sin(t * 2.5 + f.phase) + bass * 0.26;
        let boost = crest;
        if (pulseActive) {
          const wave = Math.exp(-Math.pow((f.hNorm - pulseAge * 0.58) * 6.0, 2));
          boost += wave * 0.95;
        }
        const m = (0.28 + 0.72 * lit) * twinkle + boost;
        colorObj.setRGB(1.42 * m, 1.02 * m, 0.48 * m);
        fairyRef.current.setColorAt(i, colorObj);
      }
      if (fairyRef.current.instanceColor) {
        fairyRef.current.instanceColor.needsUpdate = true;
      }
    }
  });

  const handleTreeClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    audioEngine.playChime();
    triggerTreePulse();
  };

  const boughTiers = [
    { y: 2.3, r: 4.85, h: 2.6, col: '#113d2e' },
    { y: 3.45, r: 4.4, h: 2.5, col: '#134433' },
    { y: 4.6, r: 3.95, h: 2.4, col: '#154b38' },
    { y: 5.75, r: 3.5, h: 2.3, col: '#17523d' },
    { y: 6.9, r: 3.05, h: 2.2, col: '#195842' },
    { y: 8.0, r: 2.6, h: 2.1, col: '#1b5f47' },
    { y: 9.1, r: 2.15, h: 2.0, col: '#1d664c' },
    { y: 10.15, r: 1.72, h: 1.9, col: '#1f6c51' },
    { y: 11.2, r: 1.32, h: 1.8, col: '#227256' },
    { y: 12.2, r: 0.94, h: 1.65, col: '#25795b' },
    { y: 13.15, r: 0.58, h: 1.45, col: '#298061' }
  ];

  const lamps = useMemo(() => {
    const angles = [0.22, 1.25, 2.28, 3.32, 4.35, 5.42];
    return angles.map((a) => [Math.cos(a) * 12.3, 0, Math.sin(a) * 12.3] as [number, number, number]);
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* Cobblestone Circular Plaza */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[13.5, 14.0, 0.12, 48]} />
        <meshStandardMaterial color="#3c495c" roughness={0.9} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[13.0, 13.55, 48]} />
        <meshStandardMaterial color="#cadcf0" roughness={0.82} />
      </mesh>

      {/* ==================== GRAND CHRISTMAS TREE ==================== */}
      <group onClick={handleTreeClick}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.35, 2.6, 0.72, 8]} />
          <meshStandardMaterial color="#4a5769" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.74, 0]} receiveShadow>
          <cylinderGeometry args={[2.45, 2.45, 0.1, 8]} />
          <meshStandardMaterial color="#d4e4f5" roughness={0.8} />
        </mesh>

        <mesh position={[0, 2.0, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.65, 3.2, 10]} />
          <meshStandardMaterial color="#332216" roughness={0.95} />
        </mesh>

        {boughTiers.map((tier, idx) => (
          <group key={idx} position={[0, tier.y, 0]} rotation={[0, idx * 0.38, 0]}>
            <mesh castShadow receiveShadow>
              <coneGeometry args={[tier.r, tier.h, 12]} />
              <meshStandardMaterial color={tier.col} roughness={0.8} metalness={0.04} />
            </mesh>
            <mesh position={[0, tier.h * 0.24, 0]} receiveShadow>
              <coneGeometry args={[tier.r * 0.72, tier.h * 0.52, 12]} />
              <meshStandardMaterial color="#d2e3f5" roughness={0.84} transparent opacity={0.34} />
            </mesh>
          </group>
        ))}

        {/* Delicate Spiraling Golden Garland Ribbon */}
        <mesh ref={ribbonRef} geometry={ribbonGeo}>
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffba52"
            emissiveIntensity={1.15}
            transparent
            opacity={0.78}
            toneMapped={false}
          />
        </mesh>

        {/* 280 Spiral Warm Amber Fairy Lights (Scroll-Choreographed Ignition!) */}
        <instancedMesh ref={fairyRef} args={[undefined, undefined, fairyLights.length]}>
          <sphereGeometry args={[0.072, 8, 8]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        {/* 72 Glossy Glass Baubles */}
        {baubles.map((b, i) => (
          <mesh key={i} position={b.pos} castShadow>
            <sphereGeometry args={[b.scale, 12, 12]} />
            <meshStandardMaterial color={b.color} metalness={0.86} roughness={0.14} />
          </mesh>
        ))}

        {/* Sculpted Golden Bethlehem Star Topper */}
        <group ref={starRef} position={[0, 14.45, 0]}>
          <mesh>
            <octahedronGeometry args={[0.6, 0]} />
            <meshStandardMaterial
              color="#ffe6a6"
              emissive="#ffca64"
              emissiveIntensity={1.6}
              toneMapped={false}
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
            <octahedronGeometry args={[0.5, 0]} />
            <meshStandardMaterial
              color="#fff0c4"
              emissive="#ffbe52"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        <pointLight position={[0, 5.8, 3.8]} color="#ffbe70" intensity={14} distance={22} decay={2} />
        <pointLight position={[0, 7.2, -3.5]} color="#ffbe70" intensity={12} distance={20} decay={2} />
        <pointLight position={[0, 14.3, 0]} color="#ffd585" intensity={7} distance={14} decay={2} />

        {gifts.map((g, i) => (
          <group key={i} position={g.pos} rotation={[0, g.rot, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={g.size} />
              <meshStandardMaterial color={g.color} roughness={0.62} />
            </mesh>
            <mesh>
              <boxGeometry args={[g.size[0] + 0.03, g.size[1] + 0.03, 0.09]} />
              <meshStandardMaterial color="#e6c373" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.09, g.size[1] + 0.03, g.size[2] + 0.03]} />
              <meshStandardMaterial color="#e6c373" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 6 VICTORIAN STREETLAMPS ==================== */}
      {lamps.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.28, 0.4, 8]} />
            <meshStandardMaterial color="#1a202c" metalness={0.7} roughness={0.4} />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 3.8, 8]} />
            <meshStandardMaterial color="#1a202c" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 4.18, 0]}>
            <cylinderGeometry args={[0.22, 0.16, 0.42, 6]} />
            <meshStandardMaterial
              color="#ffe5ad"
              emissive="#ffb657"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 4.48, 0]}>
            <coneGeometry args={[0.28, 0.24, 6]} />
            <meshStandardMaterial color="#1a202c" metalness={0.7} roughness={0.4} />
          </mesh>
          {i % 2 === 0 && (
            <pointLight position={[0, 4.0, 0]} color="#ffb864" intensity={10} distance={16} decay={2} />
          )}
        </group>
      ))}

      {/* ==================== 2 CHRISTMAS MARKET STALLS ==================== */}
      {[
        { pos: [-10.4, 0, 8.2] as [number, number, number], rot: 0.72 },
        { pos: [10.6, 0, -7.8] as [number, number, number], rot: -2.42 }
      ].map((stall, idx) => (
        <group key={idx} position={stall.pos} rotation={[0, stall.rot, 0]}>
          <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.5, 1.2, 1.8]} />
            <meshStandardMaterial color="#593a24" roughness={0.86} />
          </mesh>
          {[
            [-1.6, 1.7, -0.75],
            [1.6, 1.7, -0.75],
            [-1.6, 1.7, 0.75],
            [1.6, 1.7, 0.75]
          ].map((p, k) => (
            <mesh key={k} position={p as [number, number, number]} castShadow>
              <boxGeometry args={[0.12, 2.2, 0.12]} />
              <meshStandardMaterial color="#422a1a" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, 2.95, 0]} rotation={[0.18, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.0, 0.2, 2.4]} />
            <meshStandardMaterial color="#942532" roughness={0.76} />
          </mesh>
          <mesh position={[0, 3.1, 0]} rotation={[0.18, 0, 0]} receiveShadow>
            <boxGeometry args={[3.9, 0.12, 2.3]} />
            <meshStandardMaterial color="#dce9f8" roughness={0.84} />
          </mesh>
          <mesh position={[0, 2.75, 0.92]}>
            <boxGeometry args={[3.4, 0.18, 0.18]} />
            <meshStandardMaterial color="#18543d" roughness={0.82} />
          </mesh>
          {[-0.6, 0.1, 0.7].map((mx, m) => (
            <mesh key={m} position={[mx, 1.32, 0.35]}>
              <cylinderGeometry args={[0.09, 0.08, 0.2, 8]} />
              <meshStandardMaterial color={m === 1 ? '#b82a38' : '#e8dfd1'} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 2.48, 0.45]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial
              color="#ffe5ad"
              emissive="#ffae4a"
              emissiveIntensity={1.55}
              toneMapped={false}
            />
          </mesh>
          <pointLight position={[0, 2.2, 0.45]} color="#ffae4a" intensity={7} distance={11} decay={2} />
        </group>
      ))}

      {/* ==================== 4 SNOW-DUSTED WOODEN BENCHES ==================== */}
      {[
        { pos: [-5.8, 0, 8.8] as [number, number, number], rot: 0.55 },
        { pos: [6.4, 0, 8.2] as [number, number, number], rot: -0.62 },
        { pos: [-6.5, 0, -8.4] as [number, number, number], rot: 2.45 },
        { pos: [6.2, 0, -8.6] as [number, number, number], rot: -2.45 }
      ].map((b, i) => (
        <group key={i} position={b.pos} rotation={[0, b.rot, 0]}>
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.1, 0.55]} />
            <meshStandardMaterial color="#593c26" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.85, -0.24]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[2.1, 0.42, 0.08]} />
            <meshStandardMaterial color="#593c26" roughness={0.88} />
          </mesh>
          {[-0.85, 0.85].map((lx, k) => (
            <mesh key={k} position={[lx, 0.24, 0]}>
              <boxGeometry args={[0.1, 0.48, 0.48]} />
              <meshStandardMaterial color="#232b36" metalness={0.65} roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}
      {/* ==================== FESTIVE SNOWMAN BY THE PLAZA ==================== */}
      <group position={[7.4, 0.1, 6.2]} rotation={[0, -0.7, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow><sphereGeometry args={[0.72, 14, 14]} /><meshStandardMaterial color="#e4eef9" roughness={0.85} /></mesh>
        <mesh position={[0, 1.55, 0]} castShadow><sphereGeometry args={[0.52, 14, 14]} /><meshStandardMaterial color="#e8f1fb" roughness={0.85} /></mesh>
        <mesh position={[0, 2.24, 0]} castShadow><sphereGeometry args={[0.36, 14, 14]} /><meshStandardMaterial color="#eef5fc" roughness={0.82} /></mesh>
        {/* Red Winter Scarf */}
        <mesh position={[0, 1.92, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.08, 8, 16]} /><meshStandardMaterial color="#b32432" roughness={0.75} /></mesh>
        {/* Carrot Nose */}
        <mesh position={[0, 2.24, 0.42]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.06, 0.34, 8]} /><meshStandardMaterial color="#e67322" roughness={0.6} /></mesh>
        {/* Top Hat */}
        <mesh position={[0, 2.58, 0]}><cylinderGeometry args={[0.42, 0.42, 0.06, 14]} /><meshStandardMaterial color="#1a202c" roughness={0.7} /></mesh>
        <mesh position={[0, 2.86, 0]}><cylinderGeometry args={[0.26, 0.28, 0.54, 14]} /><meshStandardMaterial color="#1a202c" roughness={0.7} /></mesh>
      </group>
    </group>
  );
}
