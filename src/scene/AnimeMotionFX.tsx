import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '../store/scrollState';
import { getTerrainHeight, LAKE_CENTER, LAKE_WATER_Y } from '../world/terrain';

// 1. Foreground Anime Bokeh Crystals (parallax depth right near the camera lens)
// 2. Scroll-Velocity Motion Speed-Streaks (glowing golden-cyan rush lines on anime whip transitions)
// 3. 180 Climax Sky Lanterns rising above Starlight Ridge & Evergreen Square
// 4. Act 1 Belfry Golden Chime Shockwave Rings
// 5. Act 2 Grand Tree Bethlehem Star Stardust Spiral Burst
// 6. Act 3 Nordic Cabin Rising Chimney Smoke Wisps
// 7. Act 4 Midnight Express Glowing Firebox Embers
// 8. Act 5 Mirror Lake Skating Sparkle Trail
// 9. Act 6 Frozen Icefall Cascading Frost-Crystal Mist
// 10. Act 7 Frost Stag Pulsing Cyan Antler Aura
// 11. Act 8-9 Grand Finale Festive Christmas Fireworks (4 high-altitude stardust bursts)

const speedStreakVertex = /* glsl */ `
  attribute float aPhase;
  varying float vPhase;
  void main() {
    vPhase = aPhase;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const speedStreakFragment = /* glsl */ `
  uniform float uIntensity;
  uniform float uTime;
  varying float vPhase;
  void main() {
    float pulse = 0.55 + 0.45 * sin(uTime * 8.0 + vPhase * 12.0);
    vec3 col = mix(vec3(0.55, 0.86, 1.0), vec3(1.0, 0.84, 0.52), fract(vPhase * 7.3));
    float alpha = uIntensity * pulse * 0.48;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const CABIN_CHIMNEYS: [number, number][] = [
  [-24, 5],
  [-30, 1],
  [-34, -6],
  [-26, -10],
  [-20, -4],
  [-37, 5]
];

const FIREWORK_CENTERS: { pos: [number, number, number]; color: [number, number, number]; offset: number }[] = [
  { pos: [-16, 42, -52], color: [1.9, 1.45, 0.65], offset: 0.0 }, // Champagne Gold
  { pos: [18, 46, -48], color: [0.55, 1.85, 1.35], offset: 0.27 }, // Aurora Emerald
  { pos: [0, 50, -64], color: [1.95, 0.72, 0.95], offset: 0.54 }, // Festive Rose
  { pos: [-26, 38, -28], color: [0.75, 1.55, 2.0], offset: 0.78 } // Glacial Starlight
];

export function AnimeMotionFX() {
  const { camera } = useThree();
  const lensGroupRef = useRef<THREE.Group>(null);
  const lanternsRef = useRef<THREE.InstancedMesh>(null);
  const streakMatRef = useRef<THREE.ShaderMaterial>(null);

  // Scroll-choreographed movie FX refs
  const chimeRing1Ref = useRef<THREE.Mesh>(null);
  const chimeRing2Ref = useRef<THREE.Mesh>(null);
  const starBurstRef = useRef<THREE.InstancedMesh>(null);
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const emberRef = useRef<THREE.InstancedMesh>(null);
  const skateSparkRef = useRef<THREE.InstancedMesh>(null);
  const iceMistRef = useRef<THREE.InstancedMesh>(null);
  const stagAuraRef = useRef<THREE.InstancedMesh>(null);
  const fireworksRef = useRef<THREE.InstancedMesh>(null);

  // 14 Foreground Parallax Ice Crystals & Warm Bokeh Orbs
  const foregroundItems = useMemo(() => {
    const items: { offset: [number, number, number]; scale: number; isGold: boolean; phase: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (2.2 + (i % 4) * 1.15);
      const y = ((i * 1.73) % 3.2) - 1.5;
      const z = -4.2 - (i % 5) * 1.6;
      items.push({
        offset: [x, y, z],
        scale: 0.052 + (i % 3) * 0.03,
        isGold: i % 3 !== 0,
        phase: i * 1.15
      });
    }
    return items;
  }, []);

  // Scroll-velocity radial speed-lines around camera periphery
  const { streakGeo, streakUniforms } = useMemo(() => {
    const count = 44;
    const positions = new Float32Array(count * 2 * 3);
    const phases = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.13;
      const r1 = 2.6 + (i % 4) * 0.55;
      const r2 = r1 + 1.6 + (i % 3) * 0.45;
      const z1 = -5.5 - (i % 5) * 0.8;
      const z2 = z1 - 3.2;

      const idx = i * 6;
      positions[idx] = Math.cos(angle) * r1;
      positions[idx + 1] = Math.sin(angle) * r1 * 0.65;
      positions[idx + 2] = z1;

      positions[idx + 3] = Math.cos(angle) * r2;
      positions[idx + 4] = Math.sin(angle) * r2 * 0.65;
      positions[idx + 5] = z2;

      phases[i * 2] = i * 0.37;
      phases[i * 2 + 1] = i * 0.37;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return {
      streakGeo: geo,
      streakUniforms: {
        uIntensity: { value: 0 },
        uTime: { value: 0 }
      }
    };
  }, []);

  // 180 Climax Sky Lanterns
  const climaxLanterns = useMemo(() => {
    const list: { x: number; baseY: number; z: number; speed: number; phase: number; scale: number }[] = [];
    let seed = 909;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 180; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 6 + Math.pow(rand(), 0.72) * 78;
      list.push({
        x: Math.cos(angle) * radius,
        baseY: 12 + rand() * 34,
        z: -32 + Math.sin(angle) * radius * 0.85,
        speed: 0.35 + rand() * 0.55,
        phase: rand() * Math.PI * 2,
        scale: 0.68 + rand() * 0.65
      });
    }
    return list;
  }, []);

  // Precomputed spherical directions for 4 x 28 = 112 firework stardust sparks
  const fireworkRays = useMemo(() => {
    const rays: { burstIdx: number; dx: number; dy: number; dz: number; speed: number }[] = [];
    let s = 4242;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let b = 0; b < FIREWORK_CENTERS.length; b++) {
      for (let i = 0; i < 28; i++) {
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        rays.push({
          burstIdx: b,
          dx: Math.sin(phi) * Math.cos(theta),
          dy: Math.cos(phi),
          dz: Math.sin(phi) * Math.sin(theta),
          speed: 0.65 + rand() * 0.55
        });
      }
    }
    return rays;
  }, []);

  const chimneyBases = useMemo(
    () => CABIN_CHIMNEYS.map(([x, z]) => [x, getTerrainHeight(x, z) + 5.6, z] as [number, number, number]),
    []
  );

  const belfryY = useMemo(() => getTerrainHeight(0, 42) + 11.4, []);
  const stagBaseY = useMemo(() => getTerrainHeight(-34, -42) + 1.2, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (lanternsRef.current) {
      climaxLanterns.forEach((_, i) => {
        const warmShift = (i % 5) * 0.05;
        colorObj.setRGB(1.42, 0.92 + warmShift, 0.42 + warmShift * 0.5);
        lanternsRef.current!.setColorAt(i, colorObj);
      });
      if (lanternsRef.current.instanceColor) lanternsRef.current.instanceColor.needsUpdate = true;
    }
    if (fireworksRef.current) {
      fireworkRays.forEach((ray, i) => {
        const [r, g, b] = FIREWORK_CENTERS[ray.burstIdx].color;
        colorObj.setRGB(r, g, b);
        fireworksRef.current!.setColorAt(i, colorObj);
      });
      if (fireworksRef.current.instanceColor) fireworksRef.current.instanceColor.needsUpdate = true;
    }
  }, [climaxLanterns, fireworkRays, colorObj]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const vel = scrollState.absVelocity;
    const p = scrollState.progress;

    // 1. Camera-space foreground parallax bokeh crystals & speed-lines
    if (lensGroupRef.current) {
      lensGroupRef.current.position.copy(camera.position);
      lensGroupRef.current.quaternion.copy(camera.quaternion);

      lensGroupRef.current.children.forEach((child, idx) => {
        if (idx >= foregroundItems.length) return;
        const item = foregroundItems[idx];
        child.position.set(
          item.offset[0] - scrollState.mouseX * 0.35 + Math.sin(t * 0.7 + item.phase) * 0.14,
          item.offset[1] + scrollState.mouseY * 0.25 + Math.cos(t * 0.6 + item.phase) * 0.12,
          item.offset[2] + Math.sin(p * 18.0 + item.phase) * 0.45
        );
        child.rotation.x = t * 0.5 + item.phase;
        child.rotation.y = t * 0.8 + item.phase;
      });
    }

    if (streakMatRef.current) {
      streakMatRef.current.uniforms.uTime.value = t;
      streakMatRef.current.uniforms.uIntensity.value = THREE.MathUtils.smoothstep(vel, 0.12, 0.72);
    }

    // 2. 180 Climax Sky Lanterns
    if (lanternsRef.current) {
      const surge = THREE.MathUtils.smoothstep(p, 0.66, 0.88) * 7.5;
      for (let i = 0; i < climaxLanterns.length; i++) {
        const l = climaxLanterns[i];
        const cycle = (t * l.speed + l.phase * 5.0) % 28.0;
        dummy.position.set(
          l.x + Math.sin(t * 0.32 + l.phase) * 2.4,
          l.baseY + cycle * 0.75 + surge,
          l.z + Math.cos(t * 0.26 + l.phase) * 2.0
        );
        dummy.rotation.set(0, t * 0.25 + l.phase, Math.sin(t * 0.9 + l.phase) * 0.08);
        dummy.scale.setScalar(l.scale);
        dummy.updateMatrix();
        lanternsRef.current.setMatrixAt(i, dummy.matrix);
      }
      lanternsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Act 1 Belfry Golden Chime Shockwave Rings (0% - 16%)
    const act1Vis = 1 - THREE.MathUtils.smoothstep(p, 0.1, 0.18);
    [chimeRing1Ref.current, chimeRing2Ref.current].forEach((ring, idx) => {
      if (!ring) return;
      const phase = (t * 0.45 + idx * 0.5) % 1;
      const scale = 0.8 + phase * 8.5;
      ring.scale.setScalar(scale);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(phase * Math.PI) * 0.42 * (0.35 + act1Vis * 0.65);
    });

    // 4. Act 2 Grand Tree Bethlehem Star Stardust Spiral (10% - 30%)
    if (starBurstRef.current) {
      const act2Boost =
        THREE.MathUtils.smoothstep(p, 0.08, 0.17) * (1 - THREE.MathUtils.smoothstep(p, 0.24, 0.34));
      for (let i = 0; i < 42; i++) {
        const phase = (t * 0.38 + i / 42) % 1;
        const a = phase * Math.PI * 5.0 + i * 0.75;
        const r = 0.3 + phase * (4.2 + act2Boost * 2.8);
        const y = 14.6 + Math.sin(phase * Math.PI) * 2.8 - phase * 4.5;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        dummy.rotation.set(t * 2 + i, t * 3, 0);
        const s = Math.sin(phase * Math.PI) * (0.09 + act2Boost * 0.11);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        starBurstRef.current.setMatrixAt(i, dummy.matrix);
      }
      starBurstRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Act 3 Nordic Cabin Rising Chimney Smoke Wisps (36 puffs across 6 chimneys)
    if (smokeRef.current) {
      for (let i = 0; i < 36; i++) {
        const cIdx = i % chimneyBases.length;
        const slot = Math.floor(i / chimneyBases.length);
        const [bx, by, bz] = chimneyBases[cIdx];
        const phase = (t * 0.24 + slot / 6 + cIdx * 0.17) % 1;
        dummy.position.set(
          bx + Math.sin(t * 0.9 + i) * 0.45 * phase + phase * 1.1,
          by + phase * 6.2,
          bz + Math.cos(t * 0.7 + i) * 0.35 * phase
        );
        dummy.rotation.set(phase * 1.4, phase * 2.1, 0);
        const s = Math.sin(phase * Math.PI) * (0.35 + phase * 0.85);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        smokeRef.current.setMatrixAt(i, dummy.matrix);
      }
      smokeRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. Act 4 Midnight Express Glowing Firebox Embers above Viaduct
    if (emberRef.current) {
      const act4Boost =
        THREE.MathUtils.smoothstep(p, 0.33, 0.42) * (1 - THREE.MathUtils.smoothstep(p, 0.48, 0.56));
      for (let i = 0; i < 36; i++) {
        const phase = (t * 0.52 + i / 36) % 1;
        dummy.position.set(
          -58 + phase * 30 + Math.sin(t * 4 + i) * 1.1,
          19.2 + phase * 4.5 + Math.cos(t * 5 + i) * 0.6,
          -48 + (i % 7 - 3) * 1.2
        );
        dummy.rotation.set(t * 3, t * 4, 0);
        const s = Math.sin(phase * Math.PI) * (0.06 + act4Boost * 0.11);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        emberRef.current.setMatrixAt(i, dummy.matrix);
      }
      emberRef.current.instanceMatrix.needsUpdate = true;
    }

    // 7. Act 5 Mirror Lake Sparkling Ice-Skate Trail behind the Skating Couple
    if (skateSparkRef.current) {
      const leadT = t * 0.29 + 0.7;
      for (let i = 0; i < 24; i++) {
        const back = i * 0.085;
        const st = leadT - back;
        const x = LAKE_CENTER.x + Math.cos(st) * 8.4;
        const z = LAKE_CENTER.z + Math.sin(st) * 6.0;
        const fade = 1 - i / 24;
        dummy.position.set(
          x + Math.sin(i * 2.3) * 0.35,
          LAKE_WATER_Y + 0.14 + (1 - fade) * 0.45,
          z + Math.cos(i * 1.9) * 0.35
        );
        dummy.rotation.set(0, t * 4 + i, 0);
        dummy.scale.setScalar(fade * (0.09 + Math.sin(t * 10 + i) * 0.025));
        dummy.updateMatrix();
        skateSparkRef.current.setMatrixAt(i, dummy.matrix);
      }
      skateSparkRef.current.instanceMatrix.needsUpdate = true;
    }

    // 8. Act 6 Frozen Icefall Cascading Frost-Crystal Mist
    if (iceMistRef.current) {
      for (let i = 0; i < 32; i++) {
        const phase = (t * 0.34 + i / 32) % 1;
        dummy.position.set(
          34.8 + Math.sin(i * 1.7 + t * 0.8) * 2.2,
          13.5 - phase * 10.5,
          -27.2 + Math.cos(i * 2.1) * 1.8 + phase * 2.2
        );
        dummy.rotation.set(t + i, t * 0.6, 0);
        dummy.scale.setScalar(Math.sin(phase * Math.PI) * 0.42);
        dummy.updateMatrix();
        iceMistRef.current.setMatrixAt(i, dummy.matrix);
      }
      iceMistRef.current.instanceMatrix.needsUpdate = true;
    }

    // 9. Act 7 Frost Stag Pulsing Cyan Antler Aura
    if (stagAuraRef.current) {
      const act7Boost =
        THREE.MathUtils.smoothstep(p, 0.68, 0.76) * (1 - THREE.MathUtils.smoothstep(p, 0.82, 0.9));
      for (let i = 0; i < 24; i++) {
        const phase = (t * 0.42 + i / 24) % 1;
        const a = t * 0.9 + i * ((Math.PI * 2) / 24);
        const r = 1.6 + Math.sin(phase * Math.PI) * 1.6;
        dummy.position.set(-34 + Math.cos(a) * r, stagBaseY + phase * 4.4, -42 + Math.sin(a) * r);
        dummy.rotation.set(t * 2, t * 3, 0);
        dummy.scale.setScalar(Math.sin(phase * Math.PI) * (0.08 + act7Boost * 0.1));
        dummy.updateMatrix();
        stagAuraRef.current.setMatrixAt(i, dummy.matrix);
      }
      stagAuraRef.current.instanceMatrix.needsUpdate = true;
    }

    // 10. Act 8-9 Grand Finale Festive Christmas Fireworks (80% - 100%)
    if (fireworksRef.current) {
      const finaleVis = THREE.MathUtils.smoothstep(p, 0.78, 0.89);
      for (let i = 0; i < fireworkRays.length; i++) {
        const ray = fireworkRays[i];
        const fw = FIREWORK_CENTERS[ray.burstIdx];
        if (finaleVis < 0.01) {
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          fireworksRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const cycle = (t * 0.34 + fw.offset) % 1;
        // Ease-out spherical explosion + gentle gravity droop
        const expand = 1 - Math.pow(1 - cycle, 3);
        const radius = expand * 11.5 * ray.speed;
        const droop = cycle * cycle * 3.8;
        dummy.position.set(
          fw.pos[0] + ray.dx * radius,
          fw.pos[1] + ray.dy * radius - droop,
          fw.pos[2] + ray.dz * radius
        );
        dummy.rotation.set(t * 4 + i, t * 3, 0);
        const fade = Math.sin(cycle * Math.PI) * (1 - cycle * 0.35) * finaleVis;
        dummy.scale.setScalar(Math.max(0.0001, fade * 0.32));
        dummy.updateMatrix();
        fireworksRef.current.setMatrixAt(i, dummy.matrix);
      }
      fireworksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Camera-space foreground parallax bokeh crystals + scroll-velocity speed-lines */}
      <group ref={lensGroupRef}>
        {foregroundItems.map((item, i) => (
          <mesh key={i} position={item.offset}>
            <octahedronGeometry args={[item.scale, 0]} />
            <meshBasicMaterial
              color={item.isGold ? '#ffdfa0' : '#9ee0ff'}
              transparent
              opacity={item.isGold ? 0.42 : 0.32}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}

        <lineSegments geometry={streakGeo} frustumCulled={false}>
          <shaderMaterial
            ref={streakMatRef}
            vertexShader={speedStreakVertex}
            fragmentShader={speedStreakFragment}
            uniforms={streakUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      </group>

      {/* Act 1 Belfry Golden Chime Shockwave Rings */}
      <mesh ref={chimeRing1Ref} position={[0, belfryY, 42]}>
        <torusGeometry args={[1.0, 0.045, 8, 32]} />
        <meshBasicMaterial color="#ffd98a" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh ref={chimeRing2Ref} position={[0, belfryY, 42]}>
        <torusGeometry args={[1.0, 0.035, 8, 32]} />
        <meshBasicMaterial color="#9ee0ff" transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>

      {/* Act 2 Grand Tree Bethlehem Star Stardust Spiral */}
      <instancedMesh ref={starBurstRef} args={[undefined, undefined, 42]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffe49e" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>

      {/* Act 3 Nordic Cabin Rising Chimney Smoke Wisps */}
      <instancedMesh ref={smokeRef} args={[undefined, undefined, 36]} frustumCulled={false}>
        <dodecahedronGeometry args={[0.75, 0]} />
        <meshBasicMaterial color="#b7cce2" transparent opacity={0.16} depthWrite={false} />
      </instancedMesh>

      {/* Act 4 Midnight Express Glowing Firebox Embers */}
      <instancedMesh ref={emberRef} args={[undefined, undefined, 36]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ff9d42" transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>

      {/* Act 5 Mirror Lake Skating Sparkle Trail */}
      <instancedMesh ref={skateSparkRef} args={[undefined, undefined, 24]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#bfeaff" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>

      {/* Act 6 Frozen Icefall Cascading Frost-Crystal Mist */}
      <instancedMesh ref={iceMistRef} args={[undefined, undefined, 32]} frustumCulled={false}>
        <dodecahedronGeometry args={[0.75, 0]} />
        <meshBasicMaterial color="#9ad9ff" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} />
      </instancedMesh>

      {/* Act 7 Frost Stag Pulsing Cyan Antler Aura */}
      <instancedMesh ref={stagAuraRef} args={[undefined, undefined, 24]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#7ce2ff" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>

      {/* Act 8-9 Grand Finale Festive Christmas Fireworks (4 stardust bursts) */}
      <instancedMesh ref={fireworksRef} args={[undefined, undefined, fireworkRays.length]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </instancedMesh>

      {/* 180 Climax Sky Lanterns (single GPU draw call) */}
      <instancedMesh ref={lanternsRef} args={[undefined, undefined, climaxLanterns.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.3, 0.22, 0.65, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
