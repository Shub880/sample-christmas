import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, LAKE_CENTER, LAKE_WATER_Y } from '../../world/terrain';

interface PersonAppearance {
  coat: string;
  scarf: string;
  hat: string;
  skin: string;
  height: number;
  hasLantern?: boolean;
}

interface WalkerSpec extends PersonAppearance {
  path: [number, number][];
  speed: number;
  phase: number;
}

interface SkaterSpec extends PersonAppearance {
  rx: number;
  rz: number;
  speed: number;
  phase: number;
  figureEight?: boolean;
}

interface StaticPersonSpec extends PersonAppearance {
  pos: [number, number, number];
  rotY: number;
  phase: number;
  holdingMug?: boolean;
}

function HumanFigure({
  coat,
  scarf,
  hat,
  skin,
  height,
  hasLantern,
  holdingMug,
  leftLegRef,
  rightLegRef,
  leftArmRef,
  rightArmRef
}: PersonAppearance & {
  holdingMug?: boolean;
  leftLegRef?: React.RefObject<THREE.Mesh>;
  rightLegRef?: React.RefObject<THREE.Mesh>;
  leftArmRef?: React.RefObject<THREE.Group>;
  rightArmRef?: React.RefObject<THREE.Group>;
}) {
  return (
    <group scale={height}>
      {/* Left & Right Articulated Legs + Winter Boots */}
      <mesh ref={leftLegRef} position={[-0.1, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.06, 0.72, 7]} />
        <meshStandardMaterial color="#1f2733" roughness={0.9} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.1, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.06, 0.72, 7]} />
        <meshStandardMaterial color="#1f2733" roughness={0.9} />
      </mesh>

      {/* Flared Winter Wool Coat Torso */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.27, 0.78, 10]} />
        <meshStandardMaterial color={coat} roughness={0.82} />
      </mesh>

      {/* Knitted Scarf Collar + Hanging Tail */}
      <mesh position={[0, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.145, 0.048, 7, 14]} />
        <meshStandardMaterial color={scarf} roughness={0.78} />
      </mesh>
      <mesh position={[0.09, 1.16, 0.16]} rotation={[0.15, 0, -0.1]}>
        <boxGeometry args={[0.08, 0.34, 0.035]} />
        <meshStandardMaterial color={scarf} roughness={0.78} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.52, 0]} castShadow>
        <sphereGeometry args={[0.145, 12, 12]} />
        <meshStandardMaterial color={skin} roughness={0.7} />
      </mesh>

      {/* Winter Knit Beanie Hat + Pom-Pom */}
      <mesh position={[0, 1.61, -0.01]}>
        <sphereGeometry args={[0.155, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={hat} roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.77, -0.02]}>
        <sphereGeometry args={[0.048, 8, 8]} />
        <meshStandardMaterial color="#eef5fc" roughness={0.85} />
      </mesh>

      {/* Articulated Left Arm */}
      <group ref={leftArmRef} position={[-0.22, 1.26, 0]}>
        <mesh position={[0, -0.24, 0]} rotation={[0, 0, 0.12]} castShadow>
          <cylinderGeometry args={[0.052, 0.048, 0.52, 6]} />
          <meshStandardMaterial color={coat} roughness={0.82} />
        </mesh>
        <mesh position={[-0.03, -0.5, 0]}>
          <sphereGeometry args={[0.052, 6, 6]} />
          <meshStandardMaterial color={scarf} roughness={0.85} />
        </mesh>
      </group>

      {/* Articulated Right Arm (Optional Glowing Hand Lantern or Cocoa Mug) */}
      <group ref={rightArmRef} position={[0.22, 1.26, 0]}>
        <mesh
          position={[0, -0.24, hasLantern || holdingMug ? 0.1 : 0]}
          rotation={[hasLantern || holdingMug ? -0.55 : 0, 0, -0.12]}
          castShadow
        >
          <cylinderGeometry args={[0.052, 0.048, 0.52, 6]} />
          <meshStandardMaterial color={coat} roughness={0.82} />
        </mesh>
        <mesh position={[0.03, hasLantern || holdingMug ? -0.42 : -0.5, hasLantern || holdingMug ? 0.24 : 0]}>
          <sphereGeometry args={[0.052, 6, 6]} />
          <meshStandardMaterial color={scarf} roughness={0.85} />
        </mesh>
        {hasLantern && (
          <group position={[0.03, -0.62, 0.28]}>
            <mesh>
              <cylinderGeometry args={[0.075, 0.055, 0.18, 6]} />
              <meshStandardMaterial color="#ffe8ad" emissive="#ffb852" emissiveIntensity={1.65} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <coneGeometry args={[0.095, 0.08, 6]} />
              <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
            </mesh>
          </group>
        )}
        {holdingMug && (
          <mesh position={[0.03, -0.4, 0.28]}>
            <cylinderGeometry args={[0.055, 0.048, 0.11, 8]} />
            <meshStandardMaterial color="#b82432" roughness={0.4} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function WalkingVillager({ spec }: { spec: WalkerSpec }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const pts = spec.path.map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z), z));
    return new THREE.CatmullRomCurve3(pts, true);
  }, [spec.path]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNext = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const u = (t * spec.speed + spec.phase) % 1;
    const uNext = (u + 0.008) % 1;
    curve.getPointAt(u, tmpPos);
    curve.getPointAt(uNext, tmpNext);

    if (rootRef.current) {
      rootRef.current.position.copy(tmpPos);
      rootRef.current.position.y += Math.abs(Math.sin(t * 5.2 + spec.phase * 10)) * 0.04;
      rootRef.current.rotation.y = Math.atan2(tmpNext.x - tmpPos.x, tmpNext.z - tmpPos.z);
    }
    const stride = Math.sin(t * 5.2 + spec.phase * 10) * 0.42;
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.7;
    if (rightArmRef.current) rightArmRef.current.rotation.x = spec.hasLantern ? stride * 0.18 : stride * 0.7;
  });

  return (
    <group ref={rootRef}>
      <HumanFigure
        {...spec}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
      />
    </group>
  );
}

function IceSkater({ spec }: { spec: SkaterSpec }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * spec.speed + spec.phase;
    const x = LAKE_CENTER.x + Math.cos(t) * spec.rx;
    const z = LAKE_CENTER.z + (spec.figureEight ? Math.sin(t * 2) * spec.rz * 0.7 : Math.sin(t) * spec.rz);
    const dx = -Math.sin(t) * spec.rx;
    const dz = spec.figureEight ? Math.cos(t * 2) * 2 * spec.rz * 0.7 : Math.cos(t) * spec.rz;

    if (rootRef.current) {
      rootRef.current.position.set(x, LAKE_WATER_Y + 0.05, z);
      rootRef.current.rotation.y = Math.atan2(dx, dz);
      rootRef.current.rotation.z = Math.sin(t * 1.5) * 0.14;
    }
    const glide = Math.sin(t * 3.0) * 0.35;
    if (leftLegRef.current) leftLegRef.current.rotation.x = glide;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -glide;
    if (leftArmRef.current) leftArmRef.current.rotation.z = 0.35;
    if (rightArmRef.current) rightArmRef.current.rotation.z = -0.35;
  });

  return (
    <group ref={rootRef}>
      <HumanFigure
        {...spec}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
      />
    </group>
  );
}

function StaticVillager({ spec }: { spec: StaticPersonSpec }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = spec.rotY + Math.sin(state.clock.elapsedTime * 0.9 + spec.phase) * 0.09;
  });
  return (
    <group ref={ref} position={spec.pos}>
      <HumanFigure {...spec} />
    </group>
  );
}

export function WinterTownsfolk() {
  const walkers = useMemo<WalkerSpec[]>(
    () => [
      // Strolling down Cathedral Lantern Avenue -> Evergreen Square
      {
        path: [
          [-2.0, 42],
          [-2.2, 24],
          [-6.5, 11],
          [0, 14],
          [2.2, 26],
          [2.0, 42]
        ],
        speed: 0.018,
        phase: 0.1,
        coat: '#8f2230',
        scarf: '#f2e4cc',
        hat: '#20334d',
        skin: '#f0c8a8',
        height: 1.05,
        hasLantern: true
      },
      {
        path: [
          [-2.0, 42],
          [-2.2, 24],
          [-6.5, 11],
          [0, 14],
          [2.2, 26],
          [2.0, 42]
        ],
        speed: 0.018,
        phase: 0.125,
        coat: '#1e4d3c',
        scarf: '#d94c57',
        hat: '#5c2d24',
        skin: '#e8bc9a',
        height: 0.96
      },
      // Orbiting Evergreen Square Christmas Tree & Market Stalls
      {
        path: [
          [7.5, 6.5],
          [8.8, -4.5],
          [0, -9.2],
          [-8.8, -4.2],
          [-7.5, 6.8],
          [0, 9.5]
        ],
        speed: 0.022,
        phase: 0.35,
        coat: '#27436e',
        scarf: '#e8b85a',
        hat: '#8f2230',
        skin: '#d9a480',
        height: 1.02,
        hasLantern: true
      },
      {
        path: [
          [7.5, 6.5],
          [8.8, -4.5],
          [0, -9.2],
          [-8.8, -4.2],
          [-7.5, 6.8],
          [0, 9.5]
        ],
        speed: 0.02,
        phase: 0.82,
        coat: '#733548',
        scarf: '#dce8f5',
        hat: '#1f4a3c',
        skin: '#f2ccb0',
        height: 0.94
      },
      // Strolling through Nordic Lantern Village lane
      {
        path: [
          [-18, 2],
          [-26, -1],
          [-32, -8],
          [-28, -14],
          [-22, -6]
        ],
        speed: 0.021,
        phase: 0.25,
        coat: '#9e6c32',
        scarf: '#8f2230',
        hat: '#253345',
        skin: '#e5b996',
        height: 1.04,
        hasLantern: true
      },
      // Walking across the new North Star Covered Bridge toward Village
      {
        path: [
          [-56, 22],
          [-46, 22],
          [-36, 18],
          [-46, 20.5]
        ],
        speed: 0.024,
        phase: 0.55,
        coat: '#2a3d59',
        scarf: '#e0b254',
        hat: '#7d202c',
        skin: '#ecc2a0',
        height: 1.0,
        hasLantern: true
      }
    ],
    []
  );

  const skaters = useMemo<SkaterSpec[]>(
    () => [
      { rx: 8.5, rz: 6.2, speed: 0.34, phase: 0, coat: '#9e2434', scarf: '#f5efe6', hat: '#1e3552', skin: '#f0c8a8', height: 0.96, figureEight: true },
      { rx: 6.2, rz: 5.5, speed: -0.28, phase: 2.1, coat: '#1e5442', scarf: '#e8b85a', hat: '#8f2230', skin: '#e2b490', height: 1.02 },
      { rx: 10.5, rz: 7.4, speed: 0.24, phase: 4.0, coat: '#2b4a78', scarf: '#d94c57', hat: '#e8dfd1', skin: '#f2ccb0', height: 0.92 },
      { rx: 4.8, rz: 4.2, speed: 0.38, phase: 1.3, coat: '#78344c', scarf: '#c7e3fa', hat: '#26384d', skin: '#d6a07c', height: 0.88, figureEight: true }
    ],
    []
  );

  const staticFolks = useMemo<StaticPersonSpec[]>(() => {
    const place = (
      x: number,
      z: number,
      rotY: number,
      coat: string,
      scarf: string,
      hat: string,
      skin: string,
      height: number,
      phase: number,
      holdingMug = false,
      hasLantern = false,
      yOverride?: number
    ): StaticPersonSpec => ({
      pos: [x, yOverride ?? getTerrainHeight(x, z), z],
      rotY,
      coat,
      scarf,
      hat,
      skin,
      height,
      phase,
      holdingMug,
      hasLantern
    });

    const obsY = getTerrainHeight(0, -56) + 0.62;
    return [
      // Carolers & visitors admiring the Grand Tree in Evergreen Square
      place(-3.2, 6.2, 2.7, '#8f2230', '#f0e2c8', '#1d324a', '#f0c8a8', 1.02, 0.3, true),
      place(-1.8, 6.8, 3.0, '#1c4f3d', '#d94c57', '#e8dfd1', '#e4b792', 0.95, 1.1, true),
      place(3.6, 5.8, -2.5, '#2b4770', '#e5b85c', '#7d202c', '#ecc2a0', 1.0, 2.2),
      // Market stall cocoa visitors
      place(-8.2, 7.2, -1.2, '#753347', '#dce8f5', '#1c4f3d', '#f2ccb0', 0.98, 0.7, true),
      place(8.5, -6.5, 2.0, '#966530', '#8f2230', '#243447', '#d8a480', 1.04, 1.8, true),
      // Fireside companions warming hands by Mirror Lake
      place(14.3, 18.8, 1.1, '#264266', '#e8b85a', '#8f2230', '#efc6a6', 1.0, 0.5, true),
      place(16.9, 21.1, -2.4, '#8c2232', '#f0e2c8', '#1f4d3d', '#e0b18c', 0.94, 1.9),
      // Onlookers admiring the Crystal Carousel
      place(45.5, 19.2, 1.5, '#1e5240', '#f2e4cc', '#7d202c', '#f0c8a8', 0.96, 2.7, false, true),
      place(46.2, 21.4, 1.2, '#78344c', '#e5b85c', '#20334d', '#e5b895', 1.03, 0.9),
      // Stargazers on the Starlight Observatory Liquid Glass Overlook Balcony
      place(-1.4, -47.2, 0.15, '#264266', '#e8b85a', '#dce8f5', '#efc6a6', 1.04, 1.4, false, false, obsY),
      place(1.2, -47.0, -0.25, '#8f2230', '#f0e2c8', '#1d324a', '#e8bc9a', 0.96, 2.9, false, false, obsY),
      // Clocktower Plaza visitors
      place(42.5, -5.2, 0.8, '#966530', '#1f4d3d', '#8f2230', '#ecc2a0', 1.02, 0.4, false, true),
      place(44.2, -3.8, -2.1, '#2b4770', '#f2e4cc', '#78344c', '#f0c8a8', 0.95, 2.1, true)
    ];
  }, []);

  return (
    <group>
      {walkers.map((w, i) => (
        <WalkingVillager key={`walk-${i}`} spec={w} />
      ))}
      {skaters.map((s, i) => (
        <IceSkater key={`skate-${i}`} spec={s} />
      ))}
      {staticFolks.map((p, i) => (
        <StaticVillager key={`static-${i}`} spec={p} />
      ))}
    </group>
  );
}
