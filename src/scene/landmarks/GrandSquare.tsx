import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '../../audio/AudioEngine';
import { useValleyStore } from '../../store/useValleyStore';
import { scrollState } from '../../store/scrollState';
import { getProceduralTextures } from '../proceduralTextures';

interface BaubleInfo {
  pos: [number, number, number];
  color: string;
  scale: number;
}

// Create a sculpted, star-fluted organic spruce bough cone (drooping branch tips instead of smooth cone!)
function createSculptedBoughGeometry(radius: number, height: number, lobes = 10): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, lobes * 2, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.05) {
      const a = Math.atan2(z, x);
      const flute = 1.0 + Math.cos(a * lobes) * 0.16;
      // Droop outer lower branch tips slightly under snow weight
      const heightFrac = (y + height * 0.5) / height;
      const droop = (1 - heightFrac) * Math.max(0, Math.cos(a * lobes)) * 0.24;
      pos.setX(i, x * flute);
      pos.setZ(i, z * flute);
      pos.setY(i, y - droop);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function GrandSquare() {
  const triggerTreePulse = useValleyStore((s) => s.triggerTreePulse);
  const treePulseTime = useValleyStore((s) => s.treePulseTime);
  const starRef = useRef<THREE.Group>(null);
  const fairyRef = useRef<THREE.InstancedMesh>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  // 300 spiral fairy light bulbs wrapped naturally along the bough silhouette
  const fairyLights = useMemo(() => {
    const pts: { pos: THREE.Vector3; hNorm: number; phase: number }[] = [];
    const total = 300;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const y = 1.9 + t * 12.2;
      const radius = (1 - t * 0.92) * 4.65 + Math.sin(t * 32.0) * 0.16;
      const angle = t * Math.PI * 2 * 15.0;
      pts.push({
        pos: new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
        hNorm: t,
        phase: Math.random() * Math.PI * 2
      });
    }
    return pts;
  }, []);

  // Delicate spiraling golden light-ribbon + counter-spiraling crimson velvet garland
  const { goldRibbonGeo, velvetRibbonGeo } = useMemo(() => {
    const ptsG: THREE.Vector3[] = [];
    const ptsV: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const y = 1.8 + t * 12.1;
      const r = (1 - t * 0.91) * 4.82;
      const aG = t * Math.PI * 2 * 5.5;
      const aV = -t * Math.PI * 2 * 4.5 + Math.PI;
      ptsG.push(new THREE.Vector3(Math.cos(aG) * r, y, Math.sin(aG) * r));
      ptsV.push(new THREE.Vector3(Math.cos(aV) * (r * 0.97), y + 0.12, Math.sin(aV) * (r * 0.97)));
    }
    return {
      goldRibbonGeo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsG), 160, 0.032, 6, false),
      velvetRibbonGeo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsV), 140, 0.065, 6, false)
    };
  }, []);

  // 11 sculpted star-fluted organic spruce tiers
  const boughTiers = useMemo(() => {
    const specs = [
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
    return specs.map((s, idx) => ({
      ...s,
      geo: createSculptedBoughGeometry(s.r, s.h, idx < 6 ? 11 : 8),
      snowGeo: createSculptedBoughGeometry(s.r * 0.78, s.h * 0.56, idx < 6 ? 11 : 8)
    }));
  }, []);

  // 76 glossy glass baubles
  const baubles = useMemo<BaubleInfo[]>(() => {
    const palette = ['#c92438', '#ebb95b', '#dce8f8', '#2e68ad', '#e3633d'];
    const list: BaubleInfo[] = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 76; i++) {
      const t = 0.05 + rand() * 0.84;
      const y = 2.0 + t * 11.6;
      const r = (1 - t * 0.9) * 4.58 + 0.1;
      const a = rand() * Math.PI * 2;
      list.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        color: palette[i % palette.length],
        scale: 0.16 + rand() * 0.08
      });
    }
    return list;
  }, []);

  // 20 wrapped gift boxes around the base with 3D ribbon bows
  const gifts = useMemo(() => {
    const colors = ['#a82130', '#1d5745', '#d9a648', '#2a4f85', '#963b57'];
    const arr: { pos: [number, number, number]; size: [number, number, number]; rot: number; color: string }[] = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (i % 2) * 0.12;
      const r = 3.15 + (i % 3) * 0.65;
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

    const p = scrollState.progress;
    const igniteHeight = THREE.MathUtils.clamp((p - 0.06) / 0.16, 0.32, 1.25);

    if (starRef.current) {
      starRef.current.rotation.y = t * 0.4 + p * 6.0;
      const starScale = 0.88 + THREE.MathUtils.smoothstep(igniteHeight, 0.85, 1.1) * 0.25 + bass * 0.12;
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

  const lamps = useMemo(() => {
    const angles = [0.22, 1.25, 2.28, 3.32, 4.35, 5.42];
    return angles.map((a) => [Math.cos(a) * 12.3, 0, Math.sin(a) * 12.3] as [number, number, number]);
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* Procedural Cobblestone Circular Plaza + Snow-Dusted Stone Curb */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[13.5, 14.0, 0.12, 48]} />
        <meshStandardMaterial map={tex.cobbleMap} bumpMap={tex.cobbleBump} bumpScale={0.07} color="#8ba0ba" roughness={0.86} metalness={0.06} />
      </mesh>
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <torusGeometry args={[13.45, 0.22, 8, 48]} />
        <meshStandardMaterial color="#d2e3f5" roughness={0.82} />
      </mesh>

      {/* ==================== GRAND CHRISTMAS TREE ==================== */}
      <group onClick={handleTreeClick}>
        {/* Carved Ashlar Stone Planter Ring */}
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.35, 2.65, 0.72, 12]} />
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.06} color="#7e90aa" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.74, 0]} receiveShadow>
          <cylinderGeometry args={[2.48, 2.48, 0.12, 12]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.8} />
        </mesh>

        <mesh position={[0, 2.0, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.65, 3.2, 10]} />
          <meshStandardMaterial color="#332216" roughness={0.95} />
        </mesh>

        {/* 11 Sculpted Star-Fluted Organic Spruce Tiers */}
        {boughTiers.map((tier, idx) => (
          <group key={idx} position={[0, tier.y, 0]} rotation={[0, idx * 0.42, 0]}>
            <mesh geometry={tier.geo} castShadow receiveShadow>
              <meshStandardMaterial color={tier.col} roughness={0.78} metalness={0.04} />
            </mesh>
            <mesh geometry={tier.snowGeo} position={[0, tier.h * 0.24, 0]} receiveShadow>
              <meshStandardMaterial color="#dceaf9" roughness={0.82} transparent opacity={0.44} />
            </mesh>
          </group>
        ))}

        {/* Spiraling Golden Light Ribbon + Crimson Velvet Ribbon */}
        <mesh ref={ribbonRef} geometry={goldRibbonGeo}>
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffba52"
            emissiveIntensity={1.18}
            transparent
            opacity={0.82}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={velvetRibbonGeo}>
          <meshStandardMaterial color="#9e1f2e" roughness={0.58} metalness={0.18} />
        </mesh>

        {/* 300 Spiral Warm Amber Fairy Lights */}
        <instancedMesh ref={fairyRef} args={[undefined, undefined, fairyLights.length]}>
          <sphereGeometry args={[0.072, 8, 8]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>

        {/* 76 Glossy Glass Baubles */}
        {baubles.map((b, i) => (
          <mesh key={i} position={b.pos} castShadow>
            <sphereGeometry args={[b.scale, 12, 12]} />
            <meshStandardMaterial color={b.color} metalness={0.88} roughness={0.12} />
          </mesh>
        ))}

        {/* Ornate 8-Point Filigree Golden Bethlehem Star Topper */}
        <group ref={starRef} position={[0, 14.52, 0]}>
          <mesh>
            <octahedronGeometry args={[0.62, 0]} />
            <meshStandardMaterial color="#ffe8ad" emissive="#ffcc66" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
            <octahedronGeometry args={[0.52, 0]} />
            <meshStandardMaterial color="#fff2c7" emissive="#ffbe52" emissiveIntensity={1.45} toneMapped={false} />
          </mesh>
          <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]}>
            <torusGeometry args={[0.78, 0.035, 8, 24]} />
            <meshStandardMaterial color="#f5cf73" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>

        <pointLight position={[0, 5.8, 3.8]} color="#ffbe70" intensity={15} distance={24} decay={2} />
        <pointLight position={[0, 7.2, -3.5]} color="#ffbe70" intensity={13} distance={22} decay={2} />
        <pointLight position={[0, 14.4, 0]} color="#ffd585" intensity={8} distance={16} decay={2} />

        {/* 20 Wrapped Gift Boxes with Ribbon Bows */}
        {gifts.map((g, i) => (
          <group key={i} position={g.pos} rotation={[0, g.rot, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={g.size} />
              <meshStandardMaterial color={g.color} roughness={0.58} />
            </mesh>
            <mesh>
              <boxGeometry args={[g.size[0] + 0.03, g.size[1] + 0.03, 0.09]} />
              <meshStandardMaterial color="#e8c370" metalness={0.55} roughness={0.3} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.09, g.size[1] + 0.03, g.size[2] + 0.03]} />
              <meshStandardMaterial color="#e8c370" metalness={0.55} roughness={0.3} />
            </mesh>
            {/* Sculpted Satin Bow Loops on Top */}
            <mesh position={[0, g.size[1] / 2 + 0.07, 0]} rotation={[0, Math.PI / 4, 0]}>
              <torusGeometry args={[0.11, 0.032, 6, 12]} />
              <meshStandardMaterial color="#f0cc78" metalness={0.6} roughness={0.28} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 6 ORNATE VICTORIAN STREETLAMPS ==================== */}
      {lamps.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 0.44, 8]} />
            <meshStandardMaterial color="#1a202c" metalness={0.75} roughness={0.38} />
          </mesh>
          <mesh position={[0, 2.1, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.095, 3.8, 8]} />
            <meshStandardMaterial color="#1a202c" metalness={0.78} roughness={0.32} />
          </mesh>
          {/* Decorative Pine Wreath Collar on Lamppost */}
          <mesh position={[0, 3.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.18, 0.055, 6, 12]} />
            <meshStandardMaterial color="#18543d" roughness={0.82} />
          </mesh>
          <mesh position={[0, 4.18, 0]}>
            <cylinderGeometry args={[0.22, 0.16, 0.44, 6]} />
            <meshStandardMaterial color="#ffe7b0" emissive="#ffb856" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh position={[0, 4.5, 0]}>
            <coneGeometry args={[0.28, 0.26, 6]} />
            <meshStandardMaterial color="#1a202c" metalness={0.75} roughness={0.38} />
          </mesh>
          {i % 2 === 0 && (
            <pointLight position={[0, 4.0, 0]} color="#ffb864" intensity={11} distance={18} decay={2} />
          )}
        </group>
      ))}

      {/* ==================== 2 CHRISTMAS MARKET CHALET STALLS ==================== */}
      {[
        { pos: [-10.4, 0, 8.2] as [number, number, number], rot: 0.72 },
        { pos: [10.6, 0, -7.8] as [number, number, number], rot: -2.42 }
      ].map((stall, idx) => (
        <group key={idx} position={stall.pos} rotation={[0, stall.rot, 0]}>
          {/* Timber Plank Counter */}
          <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, 1.2, 1.85]} />
            <meshStandardMaterial map={tex.timberMap} color="#9c6c4a" roughness={0.84} />
          </mesh>
          {/* Countertop Ledge */}
          <mesh position={[0, 1.24, 0.12]}>
            <boxGeometry args={[3.78, 0.1, 2.05]} />
            <meshStandardMaterial color="#422a1a" roughness={0.82} />
          </mesh>
          {[
            [-1.65, 1.72, -0.78],
            [1.65, 1.72, -0.78],
            [-1.65, 1.72, 0.78],
            [1.65, 1.72, 0.78]
          ].map((p, k) => (
            <mesh key={k} position={p as [number, number, number]} castShadow>
              <boxGeometry args={[0.14, 2.25, 0.14]} />
              <meshStandardMaterial color="#3b2517" roughness={0.9} />
            </mesh>
          ))}
          {/* Striped Crimson-Gold Festive Awning + Snow Blanket */}
          <mesh position={[0, 2.98, 0]} rotation={[0.18, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.15, 0.22, 2.55]} />
            <meshStandardMaterial map={tex.carouselCanopyMap} roughness={0.72} />
          </mesh>
          <mesh position={[0, 3.14, 0]} rotation={[0.18, 0, 0]} receiveShadow>
            <boxGeometry args={[4.05, 0.14, 2.45]} />
            <meshStandardMaterial color="#e0eefb" roughness={0.82} />
          </mesh>
          {/* Hanging Evergreen Garland + Mini Fairy Bulbs */}
          <mesh position={[0, 2.75, 0.94]}>
            <boxGeometry args={[3.5, 0.2, 0.2]} />
            <meshStandardMaterial color="#18543d" roughness={0.82} />
          </mesh>
          {[-1.3, -0.65, 0, 0.65, 1.3].map((gx, gi) => (
            <mesh key={gi} position={[gx, 2.66, 1.05]}>
              <sphereGeometry args={[0.06, 6, 6]} />
              <meshStandardMaterial color="#ffe8ad" emissive="#ffbc54" emissiveIntensity={1.55} toneMapped={false} />
            </mesh>
          ))}
          {/* Cocoa Mugs & Miniature Display Gifts on Counter */}
          {[-0.8, -0.3, 0.35, 0.9].map((mx, m) => (
            <mesh key={m} position={[mx, 1.39, 0.42]}>
              <cylinderGeometry args={[0.09, 0.08, 0.22, 8]} />
              <meshStandardMaterial color={m % 2 === 0 ? '#b82836' : '#f0e6d8'} roughness={0.38} />
            </mesh>
          ))}
          <mesh position={[0, 2.48, 0.42]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#ffe7ad" emissive="#ffb04a" emissiveIntensity={1.55} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 2.2, 0.45]} color="#ffae4a" intensity={8} distance={12} decay={2} />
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
            <boxGeometry args={[2.15, 0.1, 0.56]} />
            <meshStandardMaterial map={tex.timberMap} color="#8c5f3f" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.85, -0.24]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[2.15, 0.42, 0.08]} />
            <meshStandardMaterial map={tex.timberMap} color="#8c5f3f" roughness={0.86} />
          </mesh>
          {[-0.85, 0.85].map((lx, k) => (
            <mesh key={k} position={[lx, 0.24, 0]}>
              <boxGeometry args={[0.1, 0.48, 0.48]} />
              <meshStandardMaterial color="#212936" metalness={0.7} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ==================== HANDCRAFTED FESTIVE SNOWMAN BY THE PLAZA ==================== */}
      <group position={[7.4, 0.1, 6.2]} rotation={[0, -0.7, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow><sphereGeometry args={[0.72, 16, 16]} /><meshStandardMaterial color="#e6f0fa" roughness={0.84} /></mesh>
        <mesh position={[0, 1.55, 0]} castShadow><sphereGeometry args={[0.52, 16, 16]} /><meshStandardMaterial color="#eaf3fc" roughness={0.84} /></mesh>
        <mesh position={[0, 2.24, 0]} castShadow><sphereGeometry args={[0.36, 16, 16]} /><meshStandardMaterial color="#f0f7fe" roughness={0.8} /></mesh>
        {/* 3 Coal Buttons on Torso */}
        {[1.32, 1.55, 1.76].map((by, bi) => (
          <mesh key={bi} position={[0, by, 0.51 - Math.abs(bi - 1) * 0.04]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshStandardMaterial color="#181c22" roughness={0.9} />
          </mesh>
        ))}
        {/* Coal Eyes */}
        {[-0.12, 0.12].map((ex, ei) => (
          <mesh key={ei} position={[ex, 2.34, 0.32]}>
            <sphereGeometry args={[0.042, 8, 8]} />
            <meshStandardMaterial color="#181c22" roughness={0.85} />
          </mesh>
        ))}
        {/* Twig Arms */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.72, 1.66, 0.08]} rotation={[0, 0, side * 0.55]}>
            <cylinderGeometry args={[0.025, 0.038, 0.85, 6]} />
            <meshStandardMaterial color="#422a18" roughness={0.95} />
          </mesh>
        ))}
        {/* Red Knit Winter Scarf + Hanging Scarf Tail */}
        <mesh position={[0, 1.92, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.085, 8, 18]} /><meshStandardMaterial color="#b82432" roughness={0.72} /></mesh>
        <mesh position={[0.22, 1.62, 0.32]} rotation={[0.18, 0, -0.22]}>
          <boxGeometry args={[0.14, 0.58, 0.05]} />
          <meshStandardMaterial color="#b82432" roughness={0.72} />
        </mesh>
        {/* Carrot Nose */}
        <mesh position={[0, 2.24, 0.42]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.06, 0.34, 8]} /><meshStandardMaterial color="#eb7724" roughness={0.58} /></mesh>
        {/* Top Hat with Crimson Ribbon Band */}
        <mesh position={[0, 2.58, 0]}><cylinderGeometry args={[0.44, 0.44, 0.06, 16]} /><meshStandardMaterial color="#1a202c" roughness={0.68} /></mesh>
        <mesh position={[0, 2.86, 0]}><cylinderGeometry args={[0.26, 0.28, 0.54, 16]} /><meshStandardMaterial color="#1a202c" roughness={0.68} /></mesh>
        <mesh position={[0, 2.66, 0]}><cylinderGeometry args={[0.29, 0.29, 0.1, 16]} /><meshStandardMaterial color="#b82432" roughness={0.65} /></mesh>
      </group>
    </group>
  );
}
