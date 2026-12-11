import { scrollState } from '../../store/scrollState';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

function createClockfaceTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const cx = 128;
  const cy = 128;

  const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 122);
  grad.addColorStop(0, '#fff7dc');
  grad.addColorStop(0.78, '#ffe2a3');
  grad.addColorStop(1, '#d49a42');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1c2432';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();

  // 12 Roman-style hour tick marks
  ctx.strokeStyle = '#1c2432';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86);
    ctx.lineTo(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Grand Alpine Gothic Clocktower & Market Plaza on the Eastern Ridge at (46, -8)
export function ClocktowerPlaza() {
  const minuteRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hourRefs = useRef<(THREE.Mesh | null)[]>([]);
  const baseY = useMemo(() => getTerrainHeight(46, -8), []);
  const tex = useMemo(() => getProceduralTextures(), []);
  const clockTex = useMemo(() => createClockfaceTexture(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const sweep = THREE.MathUtils.smoothstep(scrollState.progress, 0.48, 0.62) * Math.PI * 2.0;
    minuteRefs.current.forEach((m) => {
      if (m) m.rotation.z = -t * 0.22 - sweep;
    });
    hourRefs.current.forEach((h) => {
      if (h) h.rotation.z = -t * 0.022 - 0.6 - sweep * 0.083;
    });
  });

  const faces: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [0, 12.2, 2.12], rotY: 0 },
    { pos: [0, 12.2, -2.12], rotY: Math.PI },
    { pos: [2.12, 12.2, 0], rotY: Math.PI / 2 },
    { pos: [-2.12, 12.2, 0], rotY: -Math.PI / 2 }
  ];

  return (
    <group position={[46, baseY - 0.1, -8]}>
      {/* Cobblestone Circular Clocktower Terrace */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[7.2, 7.8, 0.4, 24]} />
        <meshStandardMaterial map={tex.cobbleMap} color="#8ba0ba" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.2, 0.16, 8, 24]} />
        <meshStandardMaterial color="#dceaf9" roughness={0.82} />
      </mesh>

      {/* Stepped Ashlar Stone Base Plinth */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 2.2, 5.2]} />
        <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.08} color="#7688a2" roughness={0.92} />
      </mesh>

      {/* Tall Ashlar Clocktower Shaft */}
      <mesh position={[0, 8.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 13.0, 4.1]} />
        <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.09} color="#8a9cb6" roughness={0.88} />
      </mesh>

      {/* Corner Stone Buttresses & Belt Moldings */}
      {[
        [-2.1, -2.1],
        [2.1, -2.1],
        [-2.1, 2.1],
        [2.1, 2.1]
      ].map(([bx, bz], i) => (
        <mesh key={i} position={[bx, 6.2, bz]} castShadow>
          <boxGeometry args={[0.55, 11.8, 0.55]} />
          <meshStandardMaterial map={tex.stoneMap} color="#73849e" roughness={0.92} />
        </mesh>
      ))}
      {[5.2, 9.8, 14.5].map((my, i) => (
        <mesh key={i} position={[0, my, 0]}>
          <boxGeometry args={[4.55, 0.3, 4.55]} />
          <meshStandardMaterial color="#b3c4dc" roughness={0.84} />
        </mesh>
      ))}

      {/* Crimson Holiday Banners draped on front & west faces */}
      {[
        [0, 6.8, 2.12, 0],
        [-2.12, 6.8, 0, -Math.PI / 2]
      ].map(([bx, by, bz, ry], i) => (
        <mesh key={i} position={[bx, by, bz]} rotation={[0, ry, 0]}>
          <boxGeometry args={[1.1, 3.2, 0.08]} />
          <meshStandardMaterial color="#961f2e" roughness={0.68} />
        </mesh>
      ))}

      {/* 4 Illuminated Working Clockfaces with Moving Golden Hands */}
      {faces.map((f, i) => (
        <group key={i} position={f.pos} rotation={[0, f.rotY, 0]}>
          <mesh>
            <circleGeometry args={[1.38, 28]} />
            <meshStandardMaterial
              map={clockTex}
              emissiveMap={clockTex}
              emissive="#ffd27d"
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <torusGeometry args={[1.4, 0.12, 8, 28]} />
            <meshStandardMaterial color="#dfb053" metalness={0.86} roughness={0.22} />
          </mesh>
          {/* Animated Minute Hand */}
          <mesh
            ref={(el) => {
              minuteRefs.current[i] = el;
            }}
            position={[0, 0, 0.08]}
          >
            <boxGeometry args={[0.08, 1.05, 0.04]} />
            <meshStandardMaterial color="#1a202c" metalness={0.7} roughness={0.35} />
          </mesh>
          {/* Animated Hour Hand */}
          <mesh
            ref={(el) => {
              hourRefs.current[i] = el;
            }}
            position={[0, 0, 0.1]}
          >
            <boxGeometry args={[0.11, 0.72, 0.04]} />
            <meshStandardMaterial color="#1a202c" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Steep Snow-Blanketed Gothic Clocktower Spire & Golden Star Finial */}
      <mesh position={[0, 17.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.15, 6.4, 4]} />
        <meshStandardMaterial color="#273447" roughness={0.82} />
      </mesh>
      <mesh position={[0, 18.08, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[2.95, 5.9, 4]} />
        <meshStandardMaterial color="#dceaf9" roughness={0.8} />
      </mesh>
      <mesh position={[0, 21.5, 0]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>

    </group>
  );
}
