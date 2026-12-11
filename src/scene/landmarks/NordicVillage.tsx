import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';

interface CabinSpec {
  x: number;
  z: number;
  rot: number;
  w: number;
  h: number;
  d: number;
  wallColor: string;
  roofColor: string;
  hasLight?: boolean;
}

const CABINS: CabinSpec[] = [
  { x: -23, z: 4, rot: 0.45, w: 5.4, h: 3.4, d: 4.6, wallColor: '#4e3524', roofColor: '#253140', hasLight: true },
  { x: -33, z: -3, rot: 1.12, w: 6.2, h: 3.9, d: 5.0, wallColor: '#5c3b28', roofColor: '#4c2329', hasLight: true },
  { x: -25, z: -14, rot: -0.52, w: 5.0, h: 3.2, d: 4.4, wallColor: '#3f2e24', roofColor: '#24353d', hasLight: true },
  { x: -37, z: -13, rot: 0.85, w: 5.6, h: 3.5, d: 4.8, wallColor: '#543826', roofColor: '#2d3748' },
  { x: -19, z: -7, rot: -1.2, w: 4.6, h: 3.0, d: 4.0, wallColor: '#493122', roofColor: '#47262c' }
];

function ChimneySmoke({ position }: { position: [number, number, number] }) {
  const puffs = useRef<THREE.Group>(null);
  const offsets = useMemo(() => [0, 0.25, 0.5, 0.75], []);

  useFrame((state) => {
    if (!puffs.current) return;
    const t = state.clock.elapsedTime * 0.28;
    puffs.current.children.forEach((child, i) => {
      const p = (t + offsets[i]) % 1;
      child.position.set(Math.sin(p * 4 + i) * 0.45 + p * 0.9, p * 4.2, p * 0.35);
      const s = 0.28 + p * 0.95;
      child.scale.setScalar(s);
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
      mat.opacity = Math.sin(p * Math.PI) * 0.26;
    });
  });

  return (
    <group ref={puffs} position={position}>
      {offsets.map((_, i) => (
        <mesh key={i}>
          <dodecahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial color="#b9cbe0" transparent opacity={0.2} roughness={1} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function NordicCabin({ spec }: { spec: CabinSpec }) {
  const y = useMemo(() => getTerrainHeight(spec.x, spec.z), [spec.x, spec.z]);
  const roofH = spec.w * 0.48;

  return (
    <group position={[spec.x, y - 0.12, spec.z]} rotation={[0, spec.rot, 0]}>
      {/* Stone Foundation */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w + 0.35, 0.65, spec.d + 0.35]} />
        <meshStandardMaterial color="#3c4654" roughness={0.95} />
      </mesh>

      {/* Main Timber Walls */}
      <mesh position={[0, 0.65 + spec.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w, spec.h, spec.d]} />
        <meshStandardMaterial color={spec.wallColor} roughness={0.88} />
      </mesh>

      {/* Pitched Gable Roof (4-sided prism) */}
      <mesh position={[0, 0.65 + spec.h + roofH / 2 - 0.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        <coneGeometry args={[Math.max(spec.w, spec.d) * 0.8, roofH, 4]} />
        <meshStandardMaterial color={spec.roofColor} roughness={0.82} />
      </mesh>

      {/* Thick Snow Blanket on Roof */}
      <mesh position={[0, 0.65 + spec.h + roofH / 2 + 0.08, 0]} rotation={[0, Math.PI / 4, 0]} receiveShadow>
        <coneGeometry args={[Math.max(spec.w, spec.d) * 0.78, roofH * 0.96, 4]} />
        <meshStandardMaterial color="#d8e7f8" roughness={0.84} />
      </mesh>

      {/* Stone Chimney + Rising Smoke */}
      <mesh position={[spec.w * 0.26, spec.h + roofH * 0.75, -spec.d * 0.18]} castShadow>
        <boxGeometry args={[0.72, 2.2, 0.72]} />
        <meshStandardMaterial color="#485363" roughness={0.94} />
      </mesh>
      <ChimneySmoke position={[spec.w * 0.26, spec.h + roofH * 0.75 + 1.25, -spec.d * 0.18]} />

      {/* Warm Glowing Front Mullioned Windows */}
      {[-spec.w * 0.26, spec.w * 0.26].map((wx, i) => (
        <group key={i} position={[wx, 0.65 + spec.h * 0.55, spec.d / 2 + 0.03]}>
          <mesh>
            <planeGeometry args={[1.05, 1.15]} />
            <meshStandardMaterial
              color="#ffe0a6"
              emissive="#ff9f43"
              emissiveIntensity={1.45}
              toneMapped={false}
            />
          </mesh>
          {/* Window crossbars */}
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[1.12, 0.08, 0.05]} />
            <meshStandardMaterial color="#2b1b12" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.08, 1.22, 0.05]} />
            <meshStandardMaterial color="#2b1b12" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Side Glowing Windows */}
      <mesh position={[spec.w / 2 + 0.03, 0.65 + spec.h * 0.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.1, 1.1]} />
        <meshStandardMaterial
          color="#ffe0a6"
          emissive="#ff9f43"
          emissiveIntensity={1.35}
          toneMapped={false}
        />
      </mesh>

      {/* Wooden Front Door & Porch Lantern */}
      <mesh position={[0, 0.65 + 1.05, spec.d / 2 + 0.04]} castShadow>
        <boxGeometry args={[1.05, 2.05, 0.08]} />
        <meshStandardMaterial color="#2c1c12" roughness={0.85} />
      </mesh>
      {/* Festive Evergreen Wreath on Front Door */}
      <mesh position={[0, 0.65 + 1.38, spec.d / 2 + 0.1]}>
        <torusGeometry args={[0.24, 0.07, 8, 16]} />
        <meshStandardMaterial color="#164a34" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.65 + 2.38, spec.d / 2 + 0.25]}>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshStandardMaterial
          color="#ffe6b0"
          emissive="#ffaa44"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>

      {spec.hasLight && (
        <pointLight
          position={[0, 2.6, spec.d / 2 + 1.4]}
          color="#ffa84c"
          intensity={11}
          distance={18}
          decay={2}
        />
      )}
    </group>
  );
}

export function NordicVillage() {
  // Warm festoon string lights draped across the village lane
  const festoonBulbs = useMemo(() => {
    const pts: [number, number, number][] = [];
    const pairs: [[number, number], [number, number]][] = [
      [[-23, 4], [-33, -3]],
      [[-33, -3], [-25, -14]],
      [[-25, -14], [-19, -7]]
    ];
    pairs.forEach(([a, b]) => {
      for (let i = 1; i < 9; i++) {
        const t = i / 9;
        const x = a[0] + (b[0] - a[0]) * t;
        const z = a[1] + (b[1] - a[1]) * t;
        const sag = Math.sin(t * Math.PI) * 1.1;
        const y = getTerrainHeight(x, z) + 4.9 - sag;
        pts.push([x, y, z]);
      }
    });
    return pts;
  }, []);

  return (
    <group>
      {CABINS.map((c, idx) => (
        <NordicCabin key={idx} spec={c} />
      ))}

      {/* Warm Village Festoon String Lights */}
      {festoonBulbs.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffb852"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
