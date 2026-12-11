import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '../store/scrollState';

// 1. Foreground Anime Bokeh Crystals (parallax depth right near the camera lens!)
// 2. Scroll-Velocity Motion Speed-Streaks (glowing golden-cyan rush lines on fast scroll!)
// 3. 120 Climax Sky Lanterns rising above Starlight Ridge & Evergreen Square!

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
    float alpha = uIntensity * pulse * 0.52;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function AnimeMotionFX() {
  const { camera } = useThree();
  const lensGroupRef = useRef<THREE.Group>(null);
  const lanternsRef = useRef<THREE.InstancedMesh>(null);
  const streakMatRef = useRef<THREE.ShaderMaterial>(null);

  // 14 Foreground Parallax Ice Crystals & Warm Bokeh Orbs positioned near the lens
  const foregroundItems = useMemo(() => {
    const items: { offset: [number, number, number]; scale: number; isGold: boolean; phase: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (2.2 + (i % 4) * 1.15);
      const y = ((i * 1.73) % 3.2) - 1.5;
      const z = -4.2 - (i % 5) * 1.6;
      items.push({
        offset: [x, y, z],
        scale: 0.055 + (i % 3) * 0.032,
        isGold: i % 3 !== 0,
        phase: i * 1.15
      });
    }
    return items;
  }, []);

  // Scroll-velocity radial speed-lines around camera periphery (anime whip-cut feel!)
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

  // 120 Climax Sky Lanterns rising across the northern ridge & valley sky
  const climaxLanterns = useMemo(() => {
    const list: { x: number; baseY: number; z: number; speed: number; phase: number; scale: number }[] = [];
    let seed = 909;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 120; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 6 + Math.pow(rand(), 0.72) * 58;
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

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!lanternsRef.current) return;
    climaxLanterns.forEach((_, i) => {
      const warmShift = (i % 5) * 0.05;
      colorObj.setRGB(1.42, 0.92 + warmShift, 0.42 + warmShift * 0.5);
      lanternsRef.current!.setColorAt(i, colorObj);
    });
    if (lanternsRef.current.instanceColor) {
      lanternsRef.current.instanceColor.needsUpdate = true;
    }
  }, [climaxLanterns, colorObj]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const vel = scrollState.absVelocity;
    const p = scrollState.progress;

    // Keep foreground parallax crystals & speed-lines attached to the camera lens
    if (lensGroupRef.current) {
      lensGroupRef.current.position.copy(camera.position);
      lensGroupRef.current.quaternion.copy(camera.quaternion);

      // Parallax drift on foreground crystals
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
      streakMatRef.current.uniforms.uIntensity.value = THREE.MathUtils.smoothstep(vel, 0.14, 0.75);
    }

    // Animate 120 Climax Sky Lanterns rising smoothly (extra elevation surge during Act 5!)
    if (lanternsRef.current) {
      const surge = THREE.MathUtils.smoothstep(p, 0.66, 0.88) * 7.5;
      for (let i = 0; i < climaxLanterns.length; i++) {
        const l = climaxLanterns[i];
        const cycle = (t * l.speed + l.phase * 5.0) % 28.0;
        const y = l.baseY + cycle * 0.75 + surge;
        const x = l.x + Math.sin(t * 0.32 + l.phase) * 2.4;
        const z = l.z + Math.cos(t * 0.26 + l.phase) * 2.0;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, t * 0.25 + l.phase, Math.sin(t * 0.9 + l.phase) * 0.08);
        dummy.scale.setScalar(l.scale);
        dummy.updateMatrix();
        lanternsRef.current.setMatrixAt(i, dummy.matrix);
      }
      lanternsRef.current.instanceMatrix.needsUpdate = true;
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

      {/* 120 Climax Sky Lanterns (single GPU draw call!) */}
      <instancedMesh ref={lanternsRef} args={[undefined, undefined, climaxLanterns.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.3, 0.22, 0.65, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
