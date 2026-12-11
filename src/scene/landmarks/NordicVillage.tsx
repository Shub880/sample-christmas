import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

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

// Peak-Detailed 8-Cabin Alpine Timber Village with A-Frame Gable Roofs, Shutters, Icicles & Catenary Festoons
const CABINS: CabinSpec[] = [
  { x: -23, z: 5, rot: 0.45, w: 5.4, h: 3.4, d: 4.6, wallColor: '#9c6e4e', roofColor: '#253345', hasLight: true },
  { x: -34, z: -2, rot: 1.12, w: 6.4, h: 4.0, d: 5.2, wallColor: '#ad7752', roofColor: '#5c252e', hasLight: true },
  { x: -25, z: -14, rot: -0.52, w: 5.2, h: 3.3, d: 4.5, wallColor: '#87634b', roofColor: '#263a45', hasLight: true },
  { x: -38, z: -13, rot: 0.85, w: 5.8, h: 3.6, d: 4.8, wallColor: '#a37250', roofColor: '#303d52' },
  { x: -19, z: -7, rot: -1.2, w: 4.6, h: 3.0, d: 4.0, wallColor: '#946546', roofColor: '#542a32' },
  { x: -34, z: 10, rot: 0.32, w: 5.2, h: 3.5, d: 4.4, wallColor: '#a67554', roofColor: '#344257', hasLight: true },
  { x: -43, z: 3, rot: 1.4, w: 5.6, h: 3.7, d: 4.8, wallColor: '#966849', roofColor: '#592932' },
  { x: -32, z: -22, rot: -0.3, w: 5.0, h: 3.2, d: 4.2, wallColor: '#9e6f4f', roofColor: '#293e4a' }
];

function ChimneySmoke({ position }: { position: [number, number, number] }) {
  const puffs = useRef<THREE.Group>(null);
  const offsets = useMemo(() => [0, 0.2, 0.4, 0.6, 0.8], []);

  useFrame((state) => {
    if (!puffs.current) return;
    const t = state.clock.elapsedTime * 0.28;
    puffs.current.children.forEach((child, i) => {
      const p = (t + offsets[i]) % 1;
      child.position.set(Math.sin(p * 4 + i) * 0.45 + p * 0.95, p * 4.5, p * 0.35);
      const s = 0.28 + p * 1.05;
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
          <meshStandardMaterial color="#c8daf0" transparent opacity={0.2} roughness={1} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function NordicCabin({ spec }: { spec: CabinSpec }) {
  const y = useMemo(() => getTerrainHeight(spec.x, spec.z), [spec.x, spec.z]);
  const tex = useMemo(() => getProceduralTextures(), []);
  const roofH = spec.w * 0.48;
  const eaveY = 0.65 + spec.h;

  // Extruded triangular gable wall prism spanning cabin depth
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-spec.w / 2, 0);
    shape.lineTo(spec.w / 2, 0);
    shape.lineTo(0, roofH);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: spec.d, bevelEnabled: false });
    geo.translate(0, 0, -spec.d / 2);
    return geo;
  }, [spec.w, spec.d, roofH]);

  const slopeAngle = Math.atan2(roofH, spec.w / 2);
  const slopeLen = Math.hypot(spec.w / 2, roofH) + 0.65;
  const overhangD = spec.d + 0.95;

  return (
    <group position={[spec.x, y - 0.12, spec.z]} rotation={[0, spec.rot, 0]}>
      {/* Ashlar Stone Foundation Plinth */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w + 0.44, 0.72, spec.d + 0.44]} />
        <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.07} color="#7687a1" roughness={0.94} />
      </mesh>

      {/* Main Textured Timber Plank Walls */}
      <mesh position={[0, 0.65 + spec.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w, spec.h, spec.d]} />
        <meshStandardMaterial map={tex.timberMap} bumpMap={tex.timberBump} bumpScale={0.07} color={spec.wallColor} roughness={0.86} />
      </mesh>

      {/* Triangular Gable End Walls */}
      <mesh geometry={gableGeo} position={[0, eaveY - 0.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={tex.timberMap} bumpMap={tex.timberBump} bumpScale={0.06} color={spec.wallColor} roughness={0.88} />
      </mesh>

      {/* Exposed Dark Corner Timber Posts & Horizontal Belt Beam */}
      {[
        [-spec.w / 2, -spec.d / 2],
        [spec.w / 2, -spec.d / 2],
        [-spec.w / 2, spec.d / 2],
        [spec.w / 2, spec.d / 2]
      ].map(([bx, bz], i) => (
        <mesh key={i} position={[bx, 0.65 + spec.h / 2, bz]} castShadow>
          <boxGeometry args={[0.26, spec.h + 0.12, 0.26]} />
          <meshStandardMaterial color="#2a1b12" roughness={0.92} />
        </mesh>
      ))}
      <mesh position={[0, eaveY, spec.d / 2 + 0.04]}>
        <boxGeometry args={[spec.w + 0.3, 0.2, 0.18]} />
        <meshStandardMaterial color="#2a1b12" roughness={0.9} />
      </mesh>

      {/* True Overhanging Steep Alpine A-Frame Roof Slopes + Thick Snow Blankets */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * (spec.w * 0.25 + 0.16), eaveY + roofH * 0.48, 0]}
          rotation={[0, 0, -side * slopeAngle]}
        >
          {/* Dark Timber Roof Slab */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[slopeLen, 0.22, overhangD]} />
            <meshStandardMaterial color={spec.roofColor} roughness={0.84} />
          </mesh>
          {/* Sculpted Snowdrift Roof Blanket */}
          <mesh position={[0, 0.18, 0]} receiveShadow>
            <boxGeometry args={[slopeLen * 0.98, 0.2, overhangD + 0.08]} />
            <meshStandardMaterial color="#e0eefb" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Wooden Ridge Cap Beam */}
      <mesh position={[0, eaveY + roofH + 0.22, 0]}>
        <boxGeometry args={[0.28, 0.24, overhangD + 0.16]} />
        <meshStandardMaterial color="#e0eefb" roughness={0.8} />
      </mesh>

      {/* Attic Loft Circular Glowing Gable Window */}
      <mesh position={[0, eaveY + roofH * 0.44, spec.d / 2 + 0.04]}>
        <circleGeometry args={[0.42, 16]} />
        <meshStandardMaterial color="#ffe5ab" emissive="#ffa844" emissiveIntensity={1.45} toneMapped={false} />
      </mesh>
      <mesh position={[0, eaveY + roofH * 0.44, spec.d / 2 + 0.06]}>
        <torusGeometry args={[0.42, 0.055, 6, 18]} />
        <meshStandardMaterial color="#2a1b12" roughness={0.9} />
      </mesh>

      {/* Hanging Crystal Icicles along Front Eave */}
      {[-0.4, -0.2, 0, 0.2, 0.4].map((t, ii) => (
        <mesh key={ii} position={[t * spec.w, eaveY - 0.18, spec.d / 2 + 0.42]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.045, 0.28 + (ii % 2) * 0.14, 5]} />
          <meshPhysicalMaterial color="#c8ebff" roughness={0.12} transparent opacity={0.76} clearcoat={1} />
        </mesh>
      ))}

      {/* Stacked Firewood Rack with Protective Lean-To */}
      <group position={[-spec.w / 2 - 0.46, 0.45, 0.2]}>
        {[0, 0.22, 0.44, 0.66].map((ly, i) => (
          <mesh key={i} position={[0, ly, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.78, 7]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#785032' : '#5e3d24'} roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Stone Chimney with Cap Cornice + Rising Woodsmoke */}
      <group position={[spec.w * 0.26, eaveY + roofH * 0.68, -spec.d * 0.18]}>
        <mesh castShadow>
          <boxGeometry args={[0.78, 2.35, 0.78]} />
          <meshStandardMaterial map={tex.stoneMap} color="#7687a1" roughness={0.94} />
        </mesh>
        <mesh position={[0, 1.22, 0]}>
          <boxGeometry args={[0.96, 0.16, 0.96]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.84} />
        </mesh>
        <ChimneySmoke position={[0, 1.38, 0]} />
      </group>

      {/* Warm Glowing Front Mullioned Windows with Carved Shutters & Snow Sills */}
      {[-spec.w * 0.28, spec.w * 0.28].map((wx, i) => (
        <group key={i} position={[wx, 0.65 + spec.h * 0.56, spec.d / 2 + 0.04]}>
          {/* Outer Timber Frame */}
          <mesh>
            <boxGeometry args={[1.18, 1.28, 0.1]} />
            <meshStandardMaterial color="#2a1a10" roughness={0.9} />
          </mesh>
          {/* Warm Amber Glowing Glass */}
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[1.0, 1.1]} />
            <meshStandardMaterial color="#ffe4ab" emissive="#ffa342" emissiveIntensity={1.48} toneMapped={false} />
          </mesh>
          {/* Mullion Crossbars */}
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[1.04, 0.065, 0.04]} />
            <meshStandardMaterial color="#2a1a10" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.065, 1.14, 0.04]} />
            <meshStandardMaterial color="#2a1a10" roughness={0.9} />
          </mesh>
          {/* Carved Side Wooden Shutters */}
          {[-0.72, 0.72].map((sx, si) => (
            <mesh key={si} position={[sx, 0, 0.02]}>
              <boxGeometry args={[0.26, 1.24, 0.06]} />
              <meshStandardMaterial color="#214d3b" roughness={0.82} />
            </mesh>
          ))}
          {/* Snow-Topped Window Sill Box */}
          <mesh position={[0, -0.7, 0.12]}>
            <boxGeometry args={[1.26, 0.16, 0.24]} />
            <meshStandardMaterial color="#3b2416" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.58, 0.12]}>
            <boxGeometry args={[1.24, 0.1, 0.22]} />
            <meshStandardMaterial color="#e0eefb" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Side Mullioned Glowing Windows */}
      {[-spec.w / 2 - 0.04, spec.w / 2 + 0.04].map((sx, si) => (
        <group key={si} position={[sx, 0.65 + spec.h * 0.56, 0]} rotation={[0, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[1.18, 1.18, 0.08]} />
            <meshStandardMaterial color="#2a1a10" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.0, 1.0]} />
            <meshStandardMaterial color="#ffe4ab" emissive="#ffa342" emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.065]}>
            <boxGeometry args={[1.02, 0.06, 0.03]} />
            <meshStandardMaterial color="#2a1a10" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.065]}>
            <boxGeometry args={[0.06, 1.02, 0.03]} />
            <meshStandardMaterial color="#2a1a10" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Paneled Wooden Front Door, Porch Posts, Stone Step, Snow Awning & Wreath */}
      <mesh position={[0, 0.65 + 1.05, spec.d / 2 + 0.04]} castShadow>
        <boxGeometry args={[1.08, 2.08, 0.1]} />
        <meshStandardMaterial color="#331e12" roughness={0.84} />
      </mesh>
      {/* Brass Door Handle */}
      <mesh position={[0.36, 0.65 + 1.0, spec.d / 2 + 0.12]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Stone Front Porch Step */}
      <mesh position={[0, 0.3, spec.d / 2 + 0.52]} receiveShadow>
        <boxGeometry args={[1.85, 0.45, 0.92]} />
        <meshStandardMaterial map={tex.stoneMap} color="#7687a1" roughness={0.92} />
      </mesh>
      {/* Timber Porch Columns */}
      {[-0.78, 0.78].map((px, pi) => (
        <mesh key={pi} position={[px, 0.65 + 1.1, spec.d / 2 + 0.82]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, 2.15, 8]} />
          <meshStandardMaterial color="#2e1d12" roughness={0.9} />
        </mesh>
      ))}
      {/* Snow-Dusted Porch Awning */}
      <mesh position={[0, 0.65 + 2.28, spec.d / 2 + 0.52]} rotation={[0.24, 0, 0]} castShadow>
        <boxGeometry args={[1.88, 0.16, 1.08]} />
        <meshStandardMaterial color="#e0eefb" roughness={0.82} />
      </mesh>
      {/* Evergreen Door Wreath + Red Ribbon */}
      <mesh position={[0, 0.65 + 1.42, spec.d / 2 + 0.12]}>
        <torusGeometry args={[0.25, 0.075, 8, 16]} />
        <meshStandardMaterial color="#18543d" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.65 + 1.18, spec.d / 2 + 0.15]}>
        <boxGeometry args={[0.14, 0.16, 0.06]} />
        <meshStandardMaterial color="#b82534" roughness={0.65} />
      </mesh>
      {/* Warm Porch Lantern */}
      <mesh position={[0, 0.65 + 2.02, spec.d / 2 + 0.44]}>
        <sphereGeometry args={[0.13, 8, 8]} />
        <meshStandardMaterial color="#ffe8b3" emissive="#ffb04a" emissiveIntensity={1.55} toneMapped={false} />
      </mesh>

      {spec.hasLight && (
        <pointLight position={[0, 2.7, spec.d / 2 + 1.5]} color="#ffa84c" intensity={13} distance={20} decay={2} />
      )}
    </group>
  );
}

export function NordicVillage() {
  const { festoonBulbs, wireGeos } = useMemo(() => {
    const pts: [number, number, number][] = [];
    const geos: THREE.TubeGeometry[] = [];
    const pairs: [[number, number], [number, number]][] = [
      [[-23, 5], [-34, -2]],
      [[-34, -2], [-25, -14]],
      [[-25, -14], [-19, -7]],
      [[-34, 10], [-23, 5]],
      [[-34, -2], [-38, -13]],
      [[-38, -13], [-32, -22]]
    ];
    pairs.forEach(([a, b]) => {
      const curvePts: THREE.Vector3[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const x = a[0] + (b[0] - a[0]) * t;
        const z = a[1] + (b[1] - a[1]) * t;
        const sag = Math.sin(t * Math.PI) * 1.15;
        const y = getTerrainHeight(x, z) + 5.2 - sag;
        curvePts.push(new THREE.Vector3(x, y, z));
        if (i > 0 && i < 12) {
          pts.push([x, y - 0.1, z]);
        }
      }
      const curve = new THREE.CatmullRomCurve3(curvePts);
      geos.push(new THREE.TubeGeometry(curve, 16, 0.022, 4, false));
    });
    return { festoonBulbs: pts, wireGeos: geos };
  }, []);

  return (
    <group>
      {CABINS.map((c, idx) => (
        <NordicCabin key={idx} spec={c} />
      ))}

      {/* Catenary Festoon Wires */}
      {wireGeos.map((geo, i) => (
        <mesh key={`wire-${i}`} geometry={geo}>
          <meshStandardMaterial color="#1a212d" roughness={0.9} />
        </mesh>
      ))}

      {/* Glowing Warm Festoon Bulbs */}
      {festoonBulbs.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.095, 8, 8]} />
          <meshStandardMaterial color="#ffe6a8" emissive="#ffba52" emissiveIntensity={1.55} toneMapped={false} />
        </mesh>
      ))}

      {/* Nordic Stone Wishing Well in Village Clearing */}
      <group position={[-28.5, getTerrainHeight(-28.5, -5.2) - 0.05, -5.2]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 1.02, 1.1, 14]} />
          <meshStandardMaterial color="#7687a1" roughness={0.92} />
        </mesh>
        <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.94, 0.12, 8, 16]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.82} />
        </mesh>
        {[-0.78, 0.78].map((wx, wi) => (
          <mesh key={wi} position={[wx, 1.75, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 1.85, 8]} />
            <meshStandardMaterial color="#3b2416" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 2.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.45, 0.95, 4]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.82} />
        </mesh>
        <mesh position={[0, 2.25, 0]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial color="#ffe7ad" emissive="#ffb652" emissiveIntensity={1.55} toneMapped={false} />
        </mesh>
      </group>

      {/* Carved Wooden Village Crossroads Signpost */}
      <group position={[-19.5, getTerrainHeight(-19.5, 1.5), 1.5]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 2.9, 8]} />
          <meshStandardMaterial color="#3b2416" roughness={0.92} />
        </mesh>
        <mesh position={[0.42, 2.45, 0]} rotation={[0, 0.25, 0]}>
          <boxGeometry args={[1.05, 0.24, 0.06]} />
          <meshStandardMaterial color="#7d5336" roughness={0.88} />
        </mesh>
        <mesh position={[-0.38, 2.05, 0]} rotation={[0, -0.35, 0]}>
          <boxGeometry args={[1.05, 0.24, 0.06]} />
          <meshStandardMaterial color="#7d5336" roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}
