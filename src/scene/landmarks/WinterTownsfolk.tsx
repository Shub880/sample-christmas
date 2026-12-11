import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight, LAKE_CENTER, LAKE_WATER_Y } from '../../world/terrain';

type HatStyle = 'beanie' | 'santa' | 'earmuffs';

interface PersonAppearance {
  coat: string;
  scarf: string;
  hat: string;
  skin: string;
  height: number;
  hatStyle?: HatStyle;
  hasLantern?: boolean;
  holdingMug?: boolean;
  holdingSongbook?: boolean;
  holdingCandle?: boolean;
  holdingGift?: boolean;
  giftColor?: string;
  holdingSparkler?: boolean;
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
  celebration?: 'carol' | 'cheer' | 'jump' | 'toast' | 'wave' | 'idle';
}

function HumanFigure({
  coat,
  scarf,
  hat,
  skin,
  height,
  hatStyle = 'beanie',
  hasLantern,
  holdingMug,
  holdingSongbook,
  holdingCandle,
  holdingGift,
  giftColor = '#c92a3e',
  holdingSparkler,
  leftLegRef,
  rightLegRef,
  leftArmRef,
  rightArmRef,
  headRef,
  sparklerRef
}: PersonAppearance & {
  leftLegRef?: React.RefObject<THREE.Group>;
  rightLegRef?: React.RefObject<THREE.Group>;
  leftArmRef?: React.RefObject<THREE.Group>;
  rightArmRef?: React.RefObject<THREE.Group>;
  headRef?: React.RefObject<THREE.Group>;
  sparklerRef?: React.RefObject<THREE.Mesh>;
}) {
  const rightRaised = Boolean(hasLantern || holdingMug || holdingCandle || holdingSparkler || holdingGift);
  const leftRaised = Boolean(holdingSongbook || holdingGift);

  return (
    <group scale={height}>
      {/* Left Articulated Leg + Fur-Cuffed Winter Boot */}
      <group ref={leftLegRef} position={[-0.1, 0.7, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <cylinderGeometry args={[0.062, 0.056, 0.54, 7]} />
          <meshStandardMaterial color="#1f2733" roughness={0.88} />
        </mesh>
        {/* Fur Boot Cuff */}
        <mesh position={[0, -0.53, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.065, 8]} />
          <meshStandardMaterial color="#ece5da" roughness={0.92} />
        </mesh>
        {/* Winter Boot */}
        <mesh position={[0, -0.62, 0.03]} castShadow>
          <boxGeometry args={[0.11, 0.14, 0.18]} />
          <meshStandardMaterial color="#3b261c" roughness={0.78} />
        </mesh>
      </group>

      {/* Right Articulated Leg + Fur-Cuffed Winter Boot */}
      <group ref={rightLegRef} position={[0.1, 0.7, 0]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <cylinderGeometry args={[0.062, 0.056, 0.54, 7]} />
          <meshStandardMaterial color="#1f2733" roughness={0.88} />
        </mesh>
        <mesh position={[0, -0.53, 0]}>
          <cylinderGeometry args={[0.068, 0.068, 0.065, 8]} />
          <meshStandardMaterial color="#ece5da" roughness={0.92} />
        </mesh>
        <mesh position={[0, -0.62, 0.03]} castShadow>
          <boxGeometry args={[0.11, 0.14, 0.18]} />
          <meshStandardMaterial color="#3b261c" roughness={0.78} />
        </mesh>
      </group>

      {/* Flared Tailored Winter Wool Coat */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <cylinderGeometry args={[0.175, 0.285, 0.78, 12]} />
        <meshStandardMaterial color={coat} roughness={0.82} />
      </mesh>

      {/* Plush White Faux-Fur Coat Hem Trim */}
      <mesh position={[0, 0.59, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.275, 0.036, 7, 16]} />
        <meshStandardMaterial color="#f2ece2" roughness={0.9} />
      </mesh>

      {/* Leather Coat Belt + Brass Buckle */}
      <mesh position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.222, 0.024, 6, 16]} />
        <meshStandardMaterial color="#2b1e17" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.96, 0.232]}>
        <boxGeometry args={[0.065, 0.052, 0.02]} />
        <meshStandardMaterial color="#e5be6a" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Brass Coat Buttons */}
      {[1.18, 1.08, 0.82].map((by, i) => (
        <mesh key={i} position={[0, by, 0.195 + (1.2 - by) * 0.14]}>
          <sphereGeometry args={[0.018, 6, 6]} />
          <meshStandardMaterial color="#e8c370" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Knitted Scarf Collar + Hanging Tail */}
      <mesh position={[0, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.148, 0.05, 7, 14]} />
        <meshStandardMaterial color={scarf} roughness={0.78} />
      </mesh>
      <mesh position={[0.095, 1.15, 0.175]} rotation={[0.14, 0, -0.1]}>
        <boxGeometry args={[0.082, 0.34, 0.036]} />
        <meshStandardMaterial color={scarf} roughness={0.78} />
      </mesh>

      {/* Expressive Head + Rosy Cheeks + Eyes + Hat */}
      <group ref={headRef} position={[0, 1.52, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.148, 12, 12]} />
          <meshStandardMaterial color={skin} roughness={0.68} />
        </mesh>
        {/* Expressive Eyes */}
        <mesh position={[-0.048, 0.025, 0.132]}>
          <sphereGeometry args={[0.015, 6, 6]} />
          <meshStandardMaterial color="#1a1c22" roughness={0.3} />
        </mesh>
        <mesh position={[0.048, 0.025, 0.132]}>
          <sphereGeometry args={[0.015, 6, 6]} />
          <meshStandardMaterial color="#1a1c22" roughness={0.3} />
        </mesh>
        {/* Rosy Winter Cheeks */}
        <mesh position={[-0.085, -0.018, 0.112]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshStandardMaterial color="#e88989" roughness={0.85} transparent opacity={0.72} />
        </mesh>
        <mesh position={[0.085, -0.018, 0.112]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshStandardMaterial color="#e88989" roughness={0.85} transparent opacity={0.72} />
        </mesh>
        {/* Cute Nose */}
        <mesh position={[0, -0.005, 0.148]}>
          <sphereGeometry args={[0.016, 6, 6]} />
          <meshStandardMaterial color={skin} roughness={0.7} />
        </mesh>

        {/* Hat Variants: Beanie, Festive Santa Hat, or Cozy Earmuffs */}
        {hatStyle === 'santa' ? (
          <group>
            <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.145, 0.036, 7, 14]} />
              <meshStandardMaterial color="#f6f2ea" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.21, -0.02]} rotation={[-0.22, 0, 0.12]}>
              <coneGeometry args={[0.145, 0.3, 10]} />
              <meshStandardMaterial color="#b81f30" roughness={0.82} />
            </mesh>
            <mesh position={[0.04, 0.35, -0.08]}>
              <sphereGeometry args={[0.046, 8, 8]} />
              <meshStandardMaterial color="#f6f2ea" roughness={0.88} />
            </mesh>
          </group>
        ) : hatStyle === 'earmuffs' ? (
          <group>
            <mesh position={[0, 0.06, 0]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.155, 0.018, 6, 14, Math.PI]} />
              <meshStandardMaterial color="#2a2422" roughness={0.6} />
            </mesh>
            <mesh position={[-0.158, 0.02, 0]}>
              <sphereGeometry args={[0.052, 8, 8]} />
              <meshStandardMaterial color={hat} roughness={0.88} />
            </mesh>
            <mesh position={[0.158, 0.02, 0]}>
              <sphereGeometry args={[0.052, 8, 8]} />
              <meshStandardMaterial color={hat} roughness={0.88} />
            </mesh>
          </group>
        ) : (
          <group>
            <mesh position={[0, 0.09, -0.01]}>
              <sphereGeometry args={[0.156, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color={hat} roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.146, 0.028, 6, 14]} />
              <meshStandardMaterial color="#f0ebe2" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.25, -0.02]}>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshStandardMaterial color="#eef5fc" roughness={0.85} />
            </mesh>
          </group>
        )}
      </group>

      {/* Articulated Left Arm (Optional Carol Songbook or Shared Gift) */}
      <group ref={leftArmRef} position={[-0.22, 1.26, 0]}>
        <mesh
          position={[0, -0.23, leftRaised ? 0.1 : 0]}
          rotation={[leftRaised ? -0.58 : 0, 0, 0.14]}
          castShadow
        >
          <cylinderGeometry args={[0.052, 0.048, 0.5, 6]} />
          <meshStandardMaterial color={coat} roughness={0.82} />
        </mesh>
        {/* Fur Cuff + Mitten */}
        <mesh position={[-0.03, leftRaised ? -0.4 : -0.48, leftRaised ? 0.22 : 0]}>
          <sphereGeometry args={[0.055, 7, 7]} />
          <meshStandardMaterial color={scarf} roughness={0.84} />
        </mesh>
        {holdingSongbook && (
          <group position={[0.12, -0.36, 0.3]} rotation={[-0.45, 0.25, 0]}>
            <mesh position={[-0.065, 0, 0]} rotation={[0, 0.22, 0]}>
              <boxGeometry args={[0.14, 0.18, 0.018]} />
              <meshStandardMaterial color="#7d1c28" roughness={0.65} />
            </mesh>
            <mesh position={[0.065, 0, 0]} rotation={[0, -0.22, 0]}>
              <boxGeometry args={[0.14, 0.18, 0.018]} />
              <meshStandardMaterial color="#7d1c28" roughness={0.65} />
            </mesh>
            <mesh position={[-0.06, 0, 0.012]} rotation={[0, 0.22, 0]}>
              <boxGeometry args={[0.12, 0.16, 0.008]} />
              <meshStandardMaterial color="#fff8e8" roughness={0.9} />
            </mesh>
            <mesh position={[0.06, 0, 0.012]} rotation={[0, -0.22, 0]}>
              <boxGeometry args={[0.12, 0.16, 0.008]} />
              <meshStandardMaterial color="#fff8e8" roughness={0.9} />
            </mesh>
          </group>
        )}
      </group>

      {/* Articulated Right Arm (Lantern, Steaming Cocoa Mug, Carol Candle, Gift Box, or Sparkler) */}
      <group ref={rightArmRef} position={[0.22, 1.26, 0]}>
        <mesh
          position={[0, -0.23, rightRaised ? 0.11 : 0]}
          rotation={[rightRaised ? -0.62 : 0, 0, -0.14]}
          castShadow
        >
          <cylinderGeometry args={[0.052, 0.048, 0.5, 6]} />
          <meshStandardMaterial color={coat} roughness={0.82} />
        </mesh>
        <mesh position={[0.03, rightRaised ? -0.4 : -0.48, rightRaised ? 0.25 : 0]}>
          <sphereGeometry args={[0.055, 7, 7]} />
          <meshStandardMaterial color={scarf} roughness={0.84} />
        </mesh>

        {hasLantern && (
          <group position={[0.03, -0.6, 0.29]}>
            <mesh>
              <cylinderGeometry args={[0.075, 0.055, 0.18, 6]} />
              <meshStandardMaterial color="#ffe8ad" emissive="#ffb852" emissiveIntensity={1.7} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <coneGeometry args={[0.095, 0.08, 6]} />
              <meshStandardMaterial color="#1f2733" metalness={0.75} roughness={0.38} />
            </mesh>
          </group>
        )}

        {holdingMug && (
          <group position={[0.03, -0.37, 0.3]}>
            <mesh>
              <cylinderGeometry args={[0.055, 0.048, 0.11, 8]} />
              <meshStandardMaterial color="#b82432" roughness={0.38} />
            </mesh>
            {/* Whipped cream & cocoa top */}
            <mesh position={[0, 0.058, 0]}>
              <sphereGeometry args={[0.046, 7, 6]} />
              <meshStandardMaterial color="#fff7eb" roughness={0.85} />
            </mesh>
          </group>
        )}

        {holdingCandle && (
          <group position={[0.02, -0.32, 0.31]}>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.012, 8]} />
              <meshStandardMaterial color="#d8b263" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.022, 0.024, 0.17, 7]} />
              <meshStandardMaterial color="#fff4dc" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.155, 0]}>
              <coneGeometry args={[0.024, 0.075, 6]} />
              <meshStandardMaterial color="#fff4c4" emissive="#ffae38" emissiveIntensity={2.8} toneMapped={false} />
            </mesh>
          </group>
        )}

        {holdingGift && (
          <group position={[-0.22, -0.37, 0.34]}>
            <mesh castShadow>
              <boxGeometry args={[0.3, 0.24, 0.26]} />
              <meshStandardMaterial color={giftColor} roughness={0.45} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.315, 0.255, 0.055]} />
              <meshStandardMaterial color="#f5cf78" metalness={0.55} roughness={0.3} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.055, 0.255, 0.275]} />
              <meshStandardMaterial color="#f5cf78" metalness={0.55} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.145, 0]}>
              <torusGeometry args={[0.045, 0.016, 6, 10]} />
              <meshStandardMaterial color="#f5cf78" metalness={0.55} roughness={0.3} />
            </mesh>
          </group>
        )}

        {holdingSparkler && (
          <group position={[0.04, -0.32, 0.3]} rotation={[-0.35, 0, -0.15]}>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.26, 5]} />
              <meshStandardMaterial color="#8c8c96" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh ref={sparklerRef} position={[0, 0.26, 0]}>
              <octahedronGeometry args={[0.062, 0]} />
              <meshStandardMaterial color="#fff8d6" emissive="#ffd166" emissiveIntensity={3.4} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

function WalkingVillager({ spec }: { spec: WalkerSpec }) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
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
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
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
    if (leftArmRef.current) leftArmRef.current.rotation.z = 0.38;
    if (rightArmRef.current) rightArmRef.current.rotation.z = -0.38;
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

/** Hand-in-Hand Ice Skating Couple gliding in synchronized romantic arcs */
function SkatingCouple() {
  const pairRef = useRef<THREE.Group>(null);
  const aLeftLeg = useRef<THREE.Group>(null);
  const aRightLeg = useRef<THREE.Group>(null);
  const bLeftLeg = useRef<THREE.Group>(null);
  const bRightLeg = useRef<THREE.Group>(null);
  const aRightArm = useRef<THREE.Group>(null);
  const bLeftArm = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.29 + 0.7;
    const rx = 8.4;
    const rz = 6.0;
    const x = LAKE_CENTER.x + Math.cos(t) * rx;
    const z = LAKE_CENTER.z + Math.sin(t) * rz;
    const dx = -Math.sin(t) * rx;
    const dz = Math.cos(t) * rz;

    if (pairRef.current) {
      pairRef.current.position.set(x, LAKE_WATER_Y + 0.05, z);
      pairRef.current.rotation.y = Math.atan2(dx, dz);
      pairRef.current.rotation.z = Math.sin(t * 2.0) * 0.1;
    }
    const stride = Math.sin(t * 3.5) * 0.32;
    if (aLeftLeg.current) aLeftLeg.current.rotation.x = stride;
    if (aRightLeg.current) aRightLeg.current.rotation.x = -stride;
    if (bLeftLeg.current) bLeftLeg.current.rotation.x = stride;
    if (bRightLeg.current) bRightLeg.current.rotation.x = -stride;
    if (aRightArm.current) aRightArm.current.rotation.z = -0.45;
    if (bLeftArm.current) bLeftArm.current.rotation.z = 0.45;
  });

  return (
    <group ref={pairRef}>
      <group position={[-0.36, 0, 0]}>
        <HumanFigure
          coat="#1e4d3c"
          scarf="#f2e4cc"
          hat="#8f2230"
          hatStyle="beanie"
          skin="#ecc2a0"
          height={1.04}
          leftLegRef={aLeftLeg}
          rightLegRef={aRightLeg}
          rightArmRef={aRightArm}
        />
      </group>
      <group position={[0.36, 0, 0]}>
        <HumanFigure
          coat="#a82436"
          scarf="#fff4e4"
          hat="#f2e4cc"
          hatStyle="earmuffs"
          skin="#f2ccb0"
          height={0.95}
          leftLegRef={bLeftLeg}
          rightLegRef={bRightLeg}
          leftArmRef={bLeftArm}
        />
      </group>
    </group>
  );
}

function CelebratingVillager({ spec }: { spec: StaticPersonSpec }) {
  const ref = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const sparklerRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = spec.phase;
    if (ref.current) {
      if (spec.celebration === 'carol') {
        ref.current.rotation.y = spec.rotY + Math.sin(t * 1.45 + p) * 0.08;
        ref.current.rotation.z = Math.sin(t * 1.8 + p) * 0.045;
      } else if (spec.celebration === 'jump') {
        const hop = Math.abs(Math.sin(t * 4.2 + p));
        ref.current.position.y = spec.pos[1] + hop * 0.22;
        ref.current.rotation.y = spec.rotY + Math.sin(t * 2.1 + p) * 0.35;
      } else {
        ref.current.rotation.y = spec.rotY + Math.sin(t * 0.95 + p) * 0.09;
      }
    }
    if (headRef.current && spec.celebration === 'carol') {
      headRef.current.rotation.x = Math.sin(t * 3.6 + p) * 0.06;
    }
    if (spec.celebration === 'cheer') {
      if (leftArmRef.current) leftArmRef.current.rotation.z = 2.25 + Math.sin(t * 4.8 + p) * 0.25;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -2.25 - Math.sin(t * 4.8 + p) * 0.25;
    } else if (spec.celebration === 'wave') {
      if (rightArmRef.current) rightArmRef.current.rotation.z = -2.2 + Math.sin(t * 5.6 + p) * 0.35;
    } else if (spec.celebration === 'toast') {
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.35 - Math.max(0, Math.sin(t * 1.9 + p)) * 0.45;
    } else if (spec.celebration === 'jump') {
      if (leftArmRef.current) leftArmRef.current.rotation.z = 1.95 + Math.sin(t * 6.5 + p) * 0.3;
      if (rightArmRef.current) rightArmRef.current.rotation.z = -1.95 - Math.sin(t * 6.5 + p) * 0.3;
    }
    if (sparklerRef.current) {
      const s = 0.78 + Math.sin(t * 24 + p) * 0.32;
      sparklerRef.current.scale.setScalar(s);
      sparklerRef.current.rotation.y = t * 8;
    }
  });

  return (
    <group ref={ref} position={spec.pos} rotation={[0, spec.rotY, 0]}>
      <HumanFigure
        {...spec}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
        headRef={headRef}
        sparklerRef={sparklerRef}
      />
    </group>
  );
}

/** Couple releasing a glowing Christmas sky lantern together on the Starlight Observatory Overlook */
function LanternReleaseCouple() {
  const lanternRef = useRef<THREE.Group>(null);
  const obsY = useMemo(() => getTerrainHeight(0, -56) + 0.62, []);

  useFrame((state) => {
    if (!lanternRef.current) return;
    const t = state.clock.elapsedTime;
    lanternRef.current.position.y = obsY + 1.95 + Math.sin(t * 1.6) * 0.14;
    lanternRef.current.rotation.y = t * 0.4;
  });

  return (
    <group>
      <CelebratingVillager
        spec={{
          pos: [-0.85, obsY, -47.0],
          rotY: 0.42,
          coat: '#264266',
          scarf: '#e8b85a',
          hat: '#dce8f5',
          hatStyle: 'beanie',
          skin: '#efc6a6',
          height: 1.04,
          phase: 1.2,
          celebration: 'wave'
        }}
      />
      <CelebratingVillager
        spec={{
          pos: [0.85, obsY, -46.9],
          rotY: -0.45,
          coat: '#8f2230',
          scarf: '#f0e2c8',
          hat: '#f2e4cc',
          hatStyle: 'earmuffs',
          skin: '#e8bc9a',
          height: 0.96,
          phase: 2.5,
          celebration: 'idle'
        }}
      />
      {/* Shared Glowing Golden Sky Lantern hovering gently between them */}
      <group ref={lanternRef} position={[0, obsY + 1.95, -46.75]}>
        <mesh>
          <cylinderGeometry args={[0.24, 0.16, 0.44, 8]} />
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffaa3b"
            emissiveIntensity={2.1}
            transparent
            opacity={0.92}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <torusGeometry args={[0.15, 0.014, 6, 12]} />
          <meshStandardMaterial color="#3b2618" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

/** Sculpted Animated Alpine Reindeer for the Christmas Sleigh */
function ReindeerSteed({
  position,
  phase,
  isLeader
}: {
  position: [number, number, number];
  phase: number;
  isLeader?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const frontLegsRef = useRef<THREE.Group>(null);
  const backLegsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 5.2 + phase;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.abs(Math.sin(t)) * 0.12;
      groupRef.current.rotation.x = Math.sin(t) * 0.06;
    }
    if (frontLegsRef.current) frontLegsRef.current.rotation.x = Math.sin(t) * 0.48;
    if (backLegsRef.current) backLegsRef.current.rotation.x = -Math.sin(t) * 0.48;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Torso */}
      <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.23, 0.72, 6, 10]} />
        <meshStandardMaterial color="#7a5136" roughness={0.82} />
      </mesh>
      {/* Cream Belly & Chest Ruff */}
      <mesh position={[0, 0.94, 0.34]}>
        <sphereGeometry args={[0.21, 8, 8]} />
        <meshStandardMaterial color="#e6d6c3" roughness={0.88} />
      </mesh>
      {/* Festive Crimson & Gold Jingle-Bell Harness */}
      <mesh position={[0, 0.94, 0.24]} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[0.23, 0.032, 6, 14]} />
        <meshStandardMaterial color="#a81d2d" roughness={0.5} />
      </mesh>
      {[-0.14, 0, 0.14].map((bx, i) => (
        <mesh key={i} position={[bx, 0.78, 0.36]}>
          <sphereGeometry args={[0.032, 6, 6]} />
          <meshStandardMaterial color="#ffd570" emissive="#ffb732" emissiveIntensity={0.8} metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      {/* Neck & Head */}
      <mesh position={[0, 1.24, 0.42]} rotation={[0.45, 0, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.16, 0.48, 8]} />
        <meshStandardMaterial color="#7a5136" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.48, 0.6]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.18, 0.18, 0.36]} />
        <meshStandardMaterial color="#7a5136" roughness={0.82} />
      </mesh>
      {/* Nose (Glowing Crimson on Lead Reindeer) */}
      <mesh position={[0, 1.45, 0.79]}>
        <sphereGeometry args={[0.042, 7, 7]} />
        {isLeader ? (
          <meshStandardMaterial color="#ff4a5c" emissive="#ff2a3e" emissiveIntensity={2.6} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#231c18" roughness={0.4} />
        )}
      </mesh>
      {/* Branching Golden Antlers */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.08, 1.58, 0.52]} rotation={[0.15, 0, side * 0.35]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.014, 0.022, 0.38, 5]} />
            <meshStandardMaterial color="#c9a574" roughness={0.65} />
          </mesh>
          <mesh position={[side * 0.07, 0.24, 0.04]} rotation={[0.2, 0, side * 0.6]}>
            <cylinderGeometry args={[0.01, 0.015, 0.2, 5]} />
            <meshStandardMaterial color="#c9a574" roughness={0.65} />
          </mesh>
        </group>
      ))}
      {/* Front & Back Articulated Legs */}
      <group ref={frontLegsRef} position={[0, 0.78, 0.3]}>
        {[-0.12, 0.12].map((lx, i) => (
          <mesh key={i} position={[lx, -0.36, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.032, 0.74, 6]} />
            <meshStandardMaterial color="#5c3b26" roughness={0.86} />
          </mesh>
        ))}
      </group>
      <group ref={backLegsRef} position={[0, 0.78, -0.3]}>
        {[-0.12, 0.12].map((lx, i) => (
          <mesh key={i} position={[lx, -0.36, 0]} castShadow>
            <cylinderGeometry args={[0.044, 0.032, 0.74, 6]} />
            <meshStandardMaterial color="#5c3b26" roughness={0.86} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Grand Festive Reindeer-Drawn Christmas Sleigh gliding along Cathedral Avenue & Evergreen Plaza */
function FestiveChristmasSleigh() {
  const sleighRef = useRef<THREE.Group>(null);
  const passengerWaveRef = useRef<THREE.Group>(null);

  const curve = useMemo(() => {
    const waypoints: [number, number][] = [
      [0, 39],
      [12.5, 22],
      [11.5, 4],
      [9.5, -11],
      [-10.5, -11],
      [-12.5, 6],
      [-11.5, 24]
    ];
    return new THREE.CatmullRomCurve3(
      waypoints.map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + 0.04, z)),
      true
    );
  }, []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNext = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const u = (t * 0.014 + 0.08) % 1;
    const uNext = (u + 0.008) % 1;
    curve.getPointAt(u, tmpPos);
    curve.getPointAt(uNext, tmpNext);

    if (sleighRef.current) {
      sleighRef.current.position.copy(tmpPos);
      sleighRef.current.rotation.y = Math.atan2(tmpNext.x - tmpPos.x, tmpNext.z - tmpPos.z);
    }
    if (passengerWaveRef.current) {
      passengerWaveRef.current.rotation.z = -2.15 + Math.sin(t * 5.4) * 0.35;
    }
  });

  return (
    <group ref={sleighRef}>
      {/* Curved Brass Sleigh Runners */}
      {[-0.78, 0.78].map((rx, i) => (
        <group key={i} position={[rx, 0.14, 0]}>
          <mesh>
            <boxGeometry args={[0.07, 0.09, 3.1]} />
            <meshStandardMaterial color="#e5bc63" metalness={0.86} roughness={0.26} />
          </mesh>
          <mesh position={[0, 0.24, 1.62]} rotation={[0.7, 0, 0]}>
            <torusGeometry args={[0.26, 0.036, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#e5bc63" metalness={0.86} roughness={0.26} />
          </mesh>
          {[-0.95, 0.0, 0.95].map((sz, j) => (
            <mesh key={j} position={[0, 0.26, sz]}>
              <cylinderGeometry args={[0.035, 0.035, 0.44, 6]} />
              <meshStandardMaterial color="#d4a750" metalness={0.82} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Crimson & Gold Sculpted Wooden Sleigh Body */}
      <mesh position={[0, 0.62, -0.05]} castShadow>
        <boxGeometry args={[1.55, 0.56, 2.5]} />
        <meshStandardMaterial color="#9e1928" roughness={0.36} metalness={0.18} />
      </mesh>
      {/* Curved Rear Backrest */}
      <mesh position={[0, 1.12, -1.16]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.58, 0.72, 0.16]} />
        <meshStandardMaterial color="#8c1522" roughness={0.38} />
      </mesh>
      {/* Gold Trim Rails */}
      {[-0.78, 0.78].map((rx, i) => (
        <mesh key={i} position={[rx, 0.92, -0.05]}>
          <boxGeometry args={[0.07, 0.07, 2.54]} />
          <meshStandardMaterial color="#f0c96d" metalness={0.85} roughness={0.24} />
        </mesh>
      ))}
      {/* Plush Emerald Velvet Seat Cushion */}
      <mesh position={[0, 0.9, -0.35]}>
        <boxGeometry args={[1.38, 0.18, 0.75]} />
        <meshStandardMaterial color="#1a4f3b" roughness={0.85} />
      </mesh>

      {/* Twin Glowing Brass Carriage Lanterns */}
      {[-0.86, 0.86].map((lx, i) => (
        <group key={i} position={[lx, 1.15, 0.95]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.08, 0.24, 6]} />
            <meshStandardMaterial color="#ffefc2" emissive="#ffb94a" emissiveIntensity={2.2} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <coneGeometry args={[0.13, 0.1, 6]} />
            <meshStandardMaterial color="#21262e" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Mound of Wrapped Christmas Gifts in the Rear */}
      <mesh position={[-0.35, 1.12, -0.88]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.45, 0.38, 0.42]} />
        <meshStandardMaterial color="#1f6b4e" roughness={0.45} />
      </mesh>
      <mesh position={[0.25, 1.18, -0.85]} rotation={[0, -0.3, 0]} castShadow>
        <boxGeometry args={[0.52, 0.46, 0.44]} />
        <meshStandardMaterial color="#d49e39" roughness={0.38} />
      </mesh>
      <mesh position={[-0.04, 1.44, -0.88]} rotation={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.36, 0.32, 0.36]} />
        <meshStandardMaterial color="#2c599d" roughness={0.42} />
      </mesh>

      {/* Cheerful Sleigh Driver (Santa Hat) + Waving Passenger */}
      <group position={[-0.36, 0.55, -0.18]}>
        <HumanFigure
          coat="#b81f30"
          scarf="#f6f1e6"
          hat="#b81f30"
          hatStyle="santa"
          skin="#f0c8a8"
          height={0.96}
        />
      </group>
      <group position={[0.36, 0.55, -0.18]}>
        <HumanFigure
          coat="#1d4f3d"
          scarf="#f0c96d"
          hat="#f6f1e6"
          hatStyle="earmuffs"
          skin="#e8bc9a"
          height={0.92}
          rightArmRef={passengerWaveRef}
        />
      </group>

      {/* Golden Harness Reins Connecting Sleigh to Reindeer */}
      {[-0.45, 0.45].map((rx, i) => (
        <mesh key={i} position={[rx, 0.92, 2.05]} rotation={[0.04, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 2.5, 5]} />
          <meshStandardMaterial color="#e8c36b" metalness={0.75} roughness={0.35} />
        </mesh>
      ))}

      {/* Twin Prancing Reindeer Team */}
      <ReindeerSteed position={[-0.56, 0, 2.95]} phase={0} isLeader />
      <ReindeerSteed position={[0.56, 0, 2.95]} phase={1.45} />
    </group>
  );
}

export function WinterTownsfolk() {
  const walkers = useMemo<WalkerSpec[]>(
    () => [
      // Strolling down Cathedral Lantern Avenue -> Evergreen Square
      {
        path: [
          [-2.2, 42],
          [-2.4, 24],
          [-6.5, 11],
          [0, 14],
          [2.4, 26],
          [2.2, 42]
        ],
        speed: 0.018,
        phase: 0.1,
        coat: '#8f2230',
        scarf: '#f2e4cc',
        hat: '#20334d',
        hatStyle: 'santa',
        skin: '#f0c8a8',
        height: 1.05,
        hasLantern: true
      },
      {
        path: [
          [-2.2, 42],
          [-2.4, 24],
          [-6.5, 11],
          [0, 14],
          [2.4, 26],
          [2.2, 42]
        ],
        speed: 0.018,
        phase: 0.125,
        coat: '#1e4d3c',
        scarf: '#d94c57',
        hat: '#f2e4cc',
        hatStyle: 'earmuffs',
        skin: '#e8bc9a',
        height: 0.96
      },
      // Orbiting Evergreen Square Christmas Tree & Market Stalls
      {
        path: [
          [7.8, 6.8],
          [9.0, -4.5],
          [0, -9.4],
          [-9.0, -4.2],
          [-7.8, 7.0],
          [0, 9.8]
        ],
        speed: 0.022,
        phase: 0.35,
        coat: '#27436e',
        scarf: '#e8b85a',
        hat: '#8f2230',
        hatStyle: 'beanie',
        skin: '#d9a480',
        height: 1.02,
        hasLantern: true
      },
      {
        path: [
          [7.8, 6.8],
          [9.0, -4.5],
          [0, -9.4],
          [-9.0, -4.2],
          [-7.8, 7.0],
          [0, 9.8]
        ],
        speed: 0.02,
        phase: 0.82,
        coat: '#733548',
        scarf: '#dce8f5',
        hat: '#b81f30',
        hatStyle: 'santa',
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
        hatStyle: 'beanie',
        skin: '#e5b996',
        height: 1.04,
        hasLantern: true
      },
      // Walking across North Star Covered Bridge toward Village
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
        hatStyle: 'santa',
        skin: '#ecc2a0',
        height: 1.0,
        hasLantern: true
      }
    ],
    []
  );

  const skaters = useMemo<SkaterSpec[]>(
    () => [
      { rx: 10.6, rz: 7.4, speed: 0.26, phase: 3.9, coat: '#2b4a78', scarf: '#d94c57', hat: '#e8dfd1', hatStyle: 'beanie', skin: '#f2ccb0', height: 0.94 },
      { rx: 5.4, rz: 4.6, speed: -0.34, phase: 2.0, coat: '#78344c', scarf: '#e8b85a', hat: '#b81f30', hatStyle: 'santa', skin: '#e2b490', height: 0.98, figureEight: true },
      { rx: 4.2, rz: 3.8, speed: 0.4, phase: 1.1, coat: '#9e2434', scarf: '#c7e3fa', hat: '#f2e4cc', hatStyle: 'earmuffs', skin: '#d6a07c', height: 0.86, figureEight: true }
    ],
    []
  );

  const celebratingFolks = useMemo<StaticPersonSpec[]>(() => {
    const place = (
      x: number,
      z: number,
      rotY: number,
      opts: Partial<StaticPersonSpec> & Pick<PersonAppearance, 'coat' | 'scarf' | 'hat' | 'skin' | 'height'>
    ): StaticPersonSpec => ({
      pos: [x, getTerrainHeight(x, z), z],
      rotY,
      phase: opts.phase ?? 0,
      ...opts
    });

    return [
      // 1. Evergreen Square Christmas Choir (5 Carolers singing with songbooks & glowing candles)
      place(-4.8, 5.5, 2.35, {
        coat: '#9c1e2e',
        scarf: '#f5ebd8',
        hat: '#b81f30',
        hatStyle: 'santa',
        skin: '#f0c8a8',
        height: 1.03,
        phase: 0.2,
        holdingSongbook: true,
        holdingCandle: true,
        celebration: 'carol'
      }),
      place(-3.7, 6.4, 2.65, {
        coat: '#1c523e',
        scarf: '#e8b85a',
        hat: '#f5ebd8',
        hatStyle: 'earmuffs',
        skin: '#e5b894',
        height: 0.95,
        phase: 0.9,
        holdingSongbook: true,
        holdingCandle: true,
        celebration: 'carol'
      }),
      place(-2.4, 7.0, 2.92, {
        coat: '#26436e',
        scarf: '#d94c57',
        hat: '#8f2230',
        hatStyle: 'beanie',
        skin: '#ecc2a0',
        height: 1.06,
        phase: 1.5,
        holdingSongbook: true,
        holdingCandle: true,
        celebration: 'carol'
      }),
      place(-1.1, 7.2, -3.05, {
        coat: '#7a2f46',
        scarf: '#dce8f5',
        hat: '#b81f30',
        hatStyle: 'santa',
        skin: '#f2ccb0',
        height: 0.92,
        phase: 2.1,
        holdingSongbook: true,
        holdingCandle: true,
        celebration: 'carol'
      }),
      place(0.1, 6.8, -2.75, {
        coat: '#966530',
        scarf: '#1f4d3d',
        hat: '#20334d',
        hatStyle: 'beanie',
        skin: '#d9a480',
        height: 1.0,
        phase: 2.8,
        holdingSongbook: true,
        holdingCandle: true,
        celebration: 'carol'
      }),

      // 2. Gift-Exchanging Family & Joyful Jumping Child with Sparkler under the Grand Tree
      place(3.0, 5.4, 1.35, {
        coat: '#234673',
        scarf: '#f2e4cc',
        hat: '#8f2230',
        hatStyle: 'beanie',
        skin: '#ecc2a0',
        height: 1.04,
        phase: 0.6,
        holdingGift: true,
        giftColor: '#c92a3e',
        celebration: 'idle'
      }),
      place(4.3, 5.1, -1.75, {
        coat: '#9e2132',
        scarf: '#e8b85a',
        hat: '#f5ebd8',
        hatStyle: 'earmuffs',
        skin: '#f2ccb0',
        height: 0.96,
        phase: 1.4,
        celebration: 'cheer'
      }),
      place(2.3, 6.5, -2.2, {
        coat: '#1e634b',
        scarf: '#d94c57',
        hat: '#b81f30',
        hatStyle: 'santa',
        skin: '#f0c8a8',
        height: 0.72,
        phase: 0.3,
        holdingSparkler: true,
        celebration: 'jump'
      }),

      // 3. Hot Cocoa Toast Friends at the Christmas Market Chalets
      place(-8.1, 6.8, 1.15, {
        coat: '#753347',
        scarf: '#dce8f5',
        hat: '#1c4f3d',
        hatStyle: 'beanie',
        skin: '#f2ccb0',
        height: 0.98,
        phase: 0.4,
        holdingMug: true,
        celebration: 'toast'
      }),
      place(-7.1, 7.2, -1.95, {
        coat: '#264266',
        scarf: '#e8b85a',
        hat: '#b81f30',
        hatStyle: 'santa',
        skin: '#e0b18c',
        height: 1.04,
        phase: 0.4,
        holdingMug: true,
        celebration: 'toast'
      }),
      place(8.4, -6.3, 2.0, {
        coat: '#966530',
        scarf: '#8f2230',
        hat: '#243447',
        hatStyle: 'beanie',
        skin: '#d8a480',
        height: 1.04,
        phase: 1.8,
        holdingMug: true,
        celebration: 'toast'
      }),

      // 4. Fireside Companions Warming Hands & Toasting by Mirror Lake
      place(14.3, 18.8, 1.1, {
        coat: '#264266',
        scarf: '#e8b85a',
        hat: '#8f2230',
        hatStyle: 'beanie',
        skin: '#efc6a6',
        height: 1.0,
        phase: 0.5,
        holdingMug: true,
        celebration: 'toast'
      }),
      place(16.9, 21.1, -2.4, {
        coat: '#8c2232',
        scarf: '#f0e2c8',
        hat: '#f5ebd8',
        hatStyle: 'earmuffs',
        skin: '#e0b18c',
        height: 0.94,
        phase: 1.9,
        holdingSparkler: true,
        celebration: 'wave'
      }),

      // 5. Onlookers Cheering at the Crystal Carousel
      place(45.5, 19.2, 1.5, {
        coat: '#1e5240',
        scarf: '#f2e4cc',
        hat: '#b81f30',
        hatStyle: 'santa',
        skin: '#f0c8a8',
        height: 0.96,
        phase: 2.7,
        hasLantern: true,
        celebration: 'idle'
      }),
      place(46.2, 21.4, 1.2, {
        coat: '#78344c',
        scarf: '#e5b85c',
        hat: '#20334d',
        hatStyle: 'beanie',
        skin: '#e5b895',
        height: 1.03,
        phase: 0.9,
        celebration: 'cheer'
      }),

      // 6. Clocktower Plaza New Year / Christmas Eve Visitors
      place(42.5, -5.2, 0.8, {
        coat: '#966530',
        scarf: '#1f4d3d',
        hat: '#8f2230',
        hatStyle: 'santa',
        skin: '#ecc2a0',
        height: 1.02,
        phase: 0.4,
        hasLantern: true,
        celebration: 'wave'
      }),
      place(44.2, -3.8, -2.1, {
        coat: '#2b4770',
        scarf: '#f2e4cc',
        hat: '#f2e4cc',
        hatStyle: 'earmuffs',
        skin: '#f0c8a8',
        height: 0.95,
        phase: 2.1,
        holdingMug: true,
        celebration: 'toast'
      })
    ];
  }, []);

  return (
    <group>
      {walkers.map((w, i) => (
        <WalkingVillager key={`walk-${i}`} spec={w} />
      ))}
      <SkatingCouple />
      {skaters.map((s, i) => (
        <IceSkater key={`skate-${i}`} spec={s} />
      ))}
      {celebratingFolks.map((p, i) => (
        <CelebratingVillager key={`cel-${i}`} spec={p} />
      ))}
      <LanternReleaseCouple />
      <FestiveChristmasSleigh />
    </group>
  );
}
