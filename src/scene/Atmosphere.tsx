import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { audioEngine } from '../audio/AudioEngine';

function createSoftDotTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(210,238,255,0.45)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function Atmosphere() {
  const snowRef = useRef<THREE.Points>(null);
  const sporeRef = useRef<THREE.Points>(null);
  const dotTex = useMemo(() => createSoftDotTexture(), []);

  // 3,000 Snowflakes distributed across the full 260-unit corridor
  const { snowPositions, snowSpeeds } = useMemo(() => {
    const count = 3000;
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 70;
      pos[i * 3 + 1] = Math.random() * 44;
      pos[i * 3 + 2] = 24 - Math.random() * 285;
      spd[i] = 0.6 + Math.random() * 1.2;
    }
    return { snowPositions: pos, snowSpeeds: spd };
  }, []);

  // 800 Rising Bioluminescent Spores (gold + Pandora cyan)
  const { sporePositions, sporeColors } = useMemo(() => {
    const count = 800;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const gold = new THREE.Color('#ffd98c');
    const cyan = new THREE.Color('#66f2ff');
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 48;
      pos[i * 3 + 1] = Math.random() * 34;
      pos[i * 3 + 2] = 16 - Math.random() * 270;
      const pick = i % 2 === 0 ? gold : cyan;
      col[i * 3] = pick.r;
      col[i * 3 + 1] = pick.g;
      col[i * 3 + 2] = pick.b;
    }
    return { sporePositions: pos, sporeColors: col };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { bass } = audioEngine.getMetrics();

    if (snowRef.current) {
      const arr = snowRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < snowSpeeds.length; i++) {
        arr[i * 3] += Math.sin(t * 0.4 + i) * 0.25 * dt;
        arr[i * 3 + 1] -= snowSpeeds[i] * dt;
        if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 44;
      }
      snowRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (sporeRef.current) {
      const arr = sporeRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += Math.cos(t * 0.6 + i) * 0.2 * dt;
        arr[i + 1] += (0.45 + bass * 0.9) * dt;
        if (arr[i + 1] > 34) arr[i + 1] = 0.2;
      }
      sporeRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      <points ref={snowRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[snowPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.22}
          map={dotTex}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={sporeRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sporePositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[sporeColors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.34}
          vertexColors
          map={dotTex}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
