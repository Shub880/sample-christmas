import { scrollState } from '../../store/scrollState';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getProceduralTextures } from '../proceduralTextures';

// Peak-Detailed 11-Arch Stone Alpine Viaduct + Orient-Express Style Midnight Christmas Steam Train
export function AlpineViaductTrain() {
  const trainGroupRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Group>(null);
  const tex = useMemo(() => getProceduralTextures(), []);

  // Viaduct spans diagonally from (-82, 16.5, -18) to (-12, 16.5, -80)
  const start = useMemo(() => new THREE.Vector3(-82, 16.5, -18), []);
  const end = useMemo(() => new THREE.Vector3(-12, 16.5, -80), []);
  const dir = useMemo(() => end.clone().sub(start).normalize(), [start, end]);
  const length = useMemo(() => start.distanceTo(end), [start, end]);
  const mid = useMemo(() => start.clone().add(end).multiplyScalar(0.5), [start, end]);
  const yaw = useMemo(() => Math.atan2(dir.x, dir.z), [dir]);

  const pierCount = 11;
  const spanLen = length / (pierCount - 1);

  const pierOffsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < pierCount; i++) {
      arr.push(-length / 2 + i * spanLen);
    }
    return arr;
  }, [length, spanLen]);

  // True curved semi-circular Roman/Alpine stone arch spandrel geometry between piers
  const archSpandrelGeo = useMemo(() => {
    const halfSpan = spanLen * 0.5;
    const archR = halfSpan - 0.72;
    const spandrelTop = 0.0;
    const archBottom = -archR - 0.4;

    const shape = new THREE.Shape();
    shape.moveTo(-halfSpan, archBottom);
    shape.lineTo(-halfSpan, spandrelTop);
    shape.lineTo(halfSpan, spandrelTop);
    shape.lineTo(halfSpan, archBottom);
    shape.lineTo(archR, archBottom);
    shape.absarc(0, archBottom, archR, 0, Math.PI, false);
    shape.lineTo(-halfSpan, archBottom);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 3.15,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2
    });
    // Rotate so the arch spans along local Z (length of viaduct) and thickness along X
    geo.translate(0, 0, -1.575);
    geo.rotateY(Math.PI / 2);
    return geo;
  }, [spanLen]);

  const steamOffsets = useMemo(() => [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84], []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = scrollState.progress;
    const act4Weight =
      THREE.MathUtils.smoothstep(p, 0.32, 0.39) * (1 - THREE.MathUtils.smoothstep(p, 0.48, 0.56));
    const idleProg = ((t * 0.042 + 0.35) % 1.35) - 0.18;
    const scrollProg = THREE.MathUtils.mapLinear(THREE.MathUtils.clamp(p, 0.35, 0.5), 0.35, 0.5, 0.22, 0.78);
    const progress = THREE.MathUtils.lerp(idleProg, scrollProg, act4Weight * 0.82);
    if (trainGroupRef.current) {
      const pos = start.clone().lerp(end, progress);
      trainGroupRef.current.position.set(pos.x, pos.y + 0.68, pos.z);
    }
    if (steamRef.current) {
      steamRef.current.children.forEach((child, i) => {
        const p = (t * 0.55 + steamOffsets[i]) % 1;
        child.position.set(Math.sin(t * 2 + i) * 0.22 * p, 2.55 + p * 4.2, 2.0 - p * 8.4);
        child.scale.setScalar(0.32 + p * 1.48);
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.36;
      });
    }
  });

  return (
    <group>
      {/* ==================== 11-ARCH SCULPTED STONE ALPINE VIADUCT ==================== */}
      <group position={[mid.x, mid.y, mid.z]} rotation={[0, yaw, 0]}>
        {/* Main Stone Track Deck & Timber Railroad Ties */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.6, 0.95, length + 1.2]} />
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.08} color="#8293ad" roughness={0.9} />
        </mesh>
        {/* Twin Steel Rails */}
        {[-0.62, 0.62].map((rx, i) => (
          <mesh key={i} position={[rx, 0.54, 0]}>
            <boxGeometry args={[0.09, 0.12, length + 0.8]} />
            <meshStandardMaterial color="#8d9eb5" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}

        {/* Snow-Capped Side Parapet Walls & Stone Cornices */}
        {[-1.65, 1.65].map((px, i) => (
          <group key={i}>
            <mesh position={[px, 0.78, 0]} castShadow>
              <boxGeometry args={[0.32, 0.78, length + 1.2]} />
              <meshStandardMaterial map={tex.stoneMap} color="#7687a1" roughness={0.9} />
            </mesh>
            <mesh position={[px, 1.22, 0]}>
              <boxGeometry args={[0.36, 0.16, length + 1.2]} />
              <meshStandardMaterial color="#dceaf9" roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* True Curved Stone Arch Spandrels between Every Pier Pair */}
        {pierOffsets.slice(0, -1).map((zOff, i) => (
          <group key={`arch-${i}`} position={[0, -0.45, zOff + spanLen * 0.5]}>
            <mesh geometry={archSpandrelGeo} castShadow receiveShadow>
              <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.09} color="#7e90aa" roughness={0.92} />
            </mesh>
            {/* Protruding Stone Keystone at Arch Crown */}
            <mesh position={[1.66, -0.45, 0]}>
              <boxGeometry args={[0.24, 0.72, 0.56]} />
              <meshStandardMaterial color="#b3c4dc" roughness={0.85} />
            </mesh>
            <mesh position={[-1.66, -0.45, 0]}>
              <boxGeometry args={[0.24, 0.72, 0.56]} />
              <meshStandardMaterial color="#b3c4dc" roughness={0.85} />
            </mesh>
            {/* Hanging Glacial Icicles beneath Arch Crown */}
            {[-1.2, 0, 1.2].map((iz, ik) => (
              <mesh key={ik} position={[1.45, -1.15, iz]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.09, 0.72 + (ik % 2) * 0.28, 5]} />
                <meshPhysicalMaterial color="#c8ebff" roughness={0.12} transparent opacity={0.76} clearcoat={1} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Tall Tapered Stone Viaduct Piers with Corbel Capitals & Wrought-Iron Lampposts */}
        {pierOffsets.map((zOff, i) => (
          <group key={i} position={[0, -9.8, zOff]}>
            {/* Main Pier Shaft */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.3, 18.8, 1.68]} />
              <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.09} color="#73849e" roughness={0.94} />
            </mesh>
            {/* Pier Capital Cornice */}
            <mesh position={[0, 6.2, 0]}>
              <boxGeometry args={[3.72, 0.42, 2.02]} />
              <meshStandardMaterial color="#9eb1cc" roughness={0.86} />
            </mesh>
            {/* Wrought-Iron Viaduct Lamppost every 2nd pier */}
            {i % 2 === 1 && (
              <group position={[1.66, 11.0, 0]}>
                <mesh position={[0, 0.85, 0]}>
                  <cylinderGeometry args={[0.045, 0.065, 1.7, 6]} />
                  <meshStandardMaterial color="#1a212e" metalness={0.75} roughness={0.38} />
                </mesh>
                <mesh position={[0, 1.85, 0]}>
                  <cylinderGeometry args={[0.18, 0.13, 0.36, 6]} />
                  <meshStandardMaterial color="#ffe7b3" emissive="#ffb856" emissiveIntensity={1.55} toneMapped={false} />
                </mesh>
                <mesh position={[0, 2.1, 0]}>
                  <coneGeometry args={[0.24, 0.2, 6]} />
                  <meshStandardMaterial color="#1a212e" metalness={0.75} roughness={0.38} />
                </mesh>
              </group>
            )}
          </group>
        ))}
      </group>

      {/* ==================== MOVING MIDNIGHT CHRISTMAS EXPRESS TRAIN ==================== */}
      <group ref={trainGroupRef} rotation={[0, yaw, 0]}>
        {/* Steam Locomotive Engine */}
        <group position={[0, 0, 0]}>
          {/* Steel Chassis Frame */}
          <mesh position={[0, 0.45, 0.3]} castShadow>
            <boxGeometry args={[1.68, 0.38, 5.2]} />
            <meshStandardMaterial color="#151c26" metalness={0.7} roughness={0.4} />
          </mesh>
          {/* Angled Steel Cowcatcher Grille at Front */}
          <mesh position={[0, 0.38, 3.25]} rotation={[0.48, 0, 0]} castShadow>
            <coneGeometry args={[0.92, 1.15, 4]} />
            <meshStandardMaterial color="#212a38" metalness={0.78} roughness={0.32} />
          </mesh>
          {/* Boiler Cylinder */}
          <mesh position={[0, 1.25, 0.9]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.74, 0.74, 3.8, 18]} />
            <meshStandardMaterial color="#182230" metalness={0.68} roughness={0.32} />
          </mesh>
          {/* Boiler Front Smokebox Door */}
          <mesh position={[0, 1.25, 2.82]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.56, 0.72, 0.24, 16]} />
            <meshStandardMaterial color="#111722" metalness={0.72} roughness={0.3} />
          </mesh>
          {/* 4 Polished Brass Boiler Bands */}
          {[-0.4, 0.45, 1.35, 2.25].map((bz, i) => (
            <mesh key={i} position={[0, 1.25, bz]}>
              <torusGeometry args={[0.76, 0.042, 8, 22]} />
              <meshStandardMaterial color="#e0b254" metalness={0.88} roughness={0.22} />
            </mesh>
          ))}
          {/* Brass Steam Dome & Sand Dome */}
          <mesh position={[0, 2.02, 0.75]} castShadow>
            <cylinderGeometry args={[0.28, 0.32, 0.55, 12]} />
            <meshStandardMaterial color="#dfb053" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, 2.3, 0.75]}>
            <sphereGeometry args={[0.28, 12, 8]} />
            <meshStandardMaterial color="#dfb053" metalness={0.86} roughness={0.22} />
          </mesh>
          {/* Flared Victorian Smokestack */}
          <mesh position={[0, 2.25, 2.15]} castShadow>
            <cylinderGeometry args={[0.32, 0.19, 1.2, 12]} />
            <meshStandardMaterial color="#151b24" metalness={0.65} roughness={0.38} />
          </mesh>
          <mesh position={[0, 2.82, 2.15]}>
            <torusGeometry args={[0.32, 0.045, 8, 16]} />
            <meshStandardMaterial color="#dfb053" metalness={0.88} roughness={0.22} />
          </mesh>
          {/* 6 Red-Spoked Driving Wheels + Brass Side Coupling Rods */}
          {[-0.65, 0.55, 1.75].map((wz, wi) => (
            <group key={wi}>
              {[-0.86, 0.86].map((wx, si) => (
                <mesh key={si} position={[wx, 0.38, wz]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.42, 0.42, 0.1, 14]} />
                  <meshStandardMaterial color="#8f1e2c" metalness={0.55} roughness={0.35} />
                </mesh>
              ))}
            </group>
          ))}
          {[-0.93, 0.93].map((rx, i) => (
            <mesh key={i} position={[rx, 0.38, 0.55]}>
              <boxGeometry args={[0.05, 0.09, 2.75]} />
              <meshStandardMaterial color="#d4a750" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}

          {/* Engineer Cab + Arched Snow-Dusted Roof */}
          <mesh position={[0, 1.62, -1.55]} castShadow>
            <boxGeometry args={[1.82, 1.92, 1.72]} />
            <meshStandardMaterial color="#851f2c" roughness={0.58} />
          </mesh>
          <mesh position={[0, 2.66, -1.55]}>
            <boxGeometry args={[2.02, 0.22, 1.95]} />
            <meshStandardMaterial color="#dceaf9" roughness={0.82} />
          </mesh>
          {/* Cab Warm Glowing Windows */}
          {[-0.93, 0.93].map((cx, i) => (
            <mesh key={i} position={[cx, 1.85, -1.55]} rotation={[0, cx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <planeGeometry args={[0.92, 0.78]} />
              <meshStandardMaterial color="#ffe5a8" emissive="#ffaa46" emissiveIntensity={1.55} toneMapped={false} />
            </mesh>
          ))}

          {/* Glowing Brass Headlamp + Soft Volumetric Beam Cone */}
          <mesh position={[0, 1.32, 2.95]}>
            <cylinderGeometry args={[0.24, 0.28, 0.22, 12]} />
            <meshStandardMaterial color="#dfb053" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.32, 3.06]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#fff5d4" emissive="#ffd882" emissiveIntensity={1.9} toneMapped={false} />
          </mesh>
          {/* Volumetric Headlight Cone */}
          <mesh position={[0, 1.25, 7.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[2.1, 9.0, 16, 1, true]} />
            <meshBasicMaterial
              color="#ffd98a"
              transparent
              opacity={0.08}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Billowing White Steam Plume */}
          <group ref={steamRef}>
            {steamOffsets.map((_, i) => (
              <mesh key={i}>
                <dodecahedronGeometry args={[0.68, 1]} />
                <meshStandardMaterial color="#dceaf9" transparent opacity={0.3} roughness={1} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Coal Tender Car directly behind Locomotive */}
        <group position={[0, 0, -4.05]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <boxGeometry args={[1.68, 1.15, 2.65]} />
            <meshStandardMaterial color="#1a2330" metalness={0.55} roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.68, 0]}>
            <boxGeometry args={[1.45, 0.35, 2.3]} />
            <meshStandardMaterial color="#12161c" roughness={0.95} />
          </mesh>
        </group>

        {/* 4 Ornate Illuminated Pullman Passenger Carriages */}
        {[1, 2, 3, 4].map((idx) => (
          <group key={idx} position={[0, 0, -idx * 5.75 - 2.4]}>
            {/* Bogie Undercarriage & Wheels */}
            <mesh position={[0, 0.32, 0]}>
              <boxGeometry args={[1.55, 0.28, 4.9]} />
              <meshStandardMaterial color="#141a24" metalness={0.7} roughness={0.4} />
            </mesh>
            {[-1.65, 1.65].map((wz, wi) => (
              <group key={wi}>
                <mesh position={[-0.82, 0.25, wz]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.28, 0.28, 0.1, 10]} />
                  <meshStandardMaterial color="#2a3444" metalness={0.75} roughness={0.35} />
                </mesh>
                <mesh position={[0.82, 0.25, wz]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.28, 0.28, 0.1, 10]} />
                  <meshStandardMaterial color="#2a3444" metalness={0.75} roughness={0.35} />
                </mesh>
              </group>
            ))}

            {/* Carriage Body (Crimson & Deep Pine Green with Gold Trim) */}
            <mesh position={[0, 1.36, 0]} castShadow>
              <boxGeometry args={[1.82, 1.78, 4.9]} />
              <meshStandardMaterial color={idx % 2 === 1 ? '#871f2c' : '#164a39'} roughness={0.56} />
            </mesh>
            {/* Gold Waistline Filigree Trim */}
            <mesh position={[0, 0.92, 0]}>
              <boxGeometry args={[1.88, 0.08, 4.94]} />
              <meshStandardMaterial color="#e0b254" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 2.08, 0]}>
              <boxGeometry args={[1.88, 0.08, 4.94]} />
              <meshStandardMaterial color="#e0b254" metalness={0.85} roughness={0.25} />
            </mesh>

            {/* Clerestory Raised Roof + Snow Blanket */}
            <mesh position={[0, 2.34, 0]}>
              <boxGeometry args={[1.96, 0.22, 5.1]} />
              <meshStandardMaterial color="#dceaf9" roughness={0.82} />
            </mesh>
            <mesh position={[0, 2.54, 0]}>
              <boxGeometry args={[1.15, 0.22, 4.6]} />
              <meshStandardMaterial color="#2a3547" roughness={0.78} />
            </mesh>

            {/* 4 Framed Warm Mullioned Passenger Windows on Both Sides */}
            {[-1.58, -0.52, 0.52, 1.58].map((wz, wIdx) => (
              <group key={wIdx}>
                {[0.92, -0.92].map((sx, sIdx) => (
                  <group key={sIdx} position={[sx, 1.52, wz]} rotation={[0, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                    <mesh>
                      <planeGeometry args={[0.76, 0.78]} />
                      <meshStandardMaterial color="#ffe5ad" emissive="#ffa945" emissiveIntensity={1.5} toneMapped={false} />
                    </mesh>
                    {/* Window Mullion Crossbar */}
                    <mesh position={[0, 0.05, 0.015]}>
                      <boxGeometry args={[0.78, 0.05, 0.02]} />
                      <meshStandardMaterial color="#2b1b12" roughness={0.85} />
                    </mesh>
                  </group>
                ))}
              </group>
            ))}

            {/* Glowing Ruby Tail Lanterns on Final Carriage */}
            {idx === 4 && (
              <group position={[0, 1.35, -2.52]}>
                {[-0.65, 0.65].map((tx, ti) => (
                  <mesh key={ti} position={[tx, 0, 0]}>
                    <sphereGeometry args={[0.14, 8, 8]} />
                    <meshStandardMaterial color="#ff5e6c" emissive="#ff2a3c" emissiveIntensity={1.8} toneMapped={false} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}
