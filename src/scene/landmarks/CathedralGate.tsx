import { scrollState } from '../../store/scrollState';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

// Epic Peak-Detailed Snow-Dusted Gothic-Nordic Stone Cathedral Archway & Belfry at (0, 46)
// With wing buttress courtyard walls, draped evergreen swag garlands, and catenary lantern chains
export function CathedralGate() {
  const bellRef = useRef<THREE.Group>(null);
  const baseY = useMemo(() => getTerrainHeight(0, 46), []);
  const tex = useMemo(() => getProceduralTextures(), []);

  // True Gothic pointed-arch stone spandrel extruded across the 9.6-unit opening
  const gothicArchGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const halfW = 5.1;
    const archW = 4.65;
    const topY = 10.2;
    const springY = 5.4;
    const apexY = 9.05;

    shape.moveTo(-halfW, springY);
    shape.lineTo(-halfW, topY);
    shape.lineTo(halfW, topY);
    shape.lineTo(halfW, springY);
    shape.lineTo(archW, springY);
    shape.quadraticCurveTo(archW * 0.78, apexY - 0.55, 0, apexY);
    shape.quadraticCurveTo(-archW * 0.78, apexY - 0.55, -archW, springY);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 2.6,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 2
    });
    geo.translate(0, 0, -1.3);
    return geo;
  }, []);

  // Sculpted flared bronze Christmas bell profile via LatheGeometry
  const bellGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.24, 0.02),
      new THREE.Vector2(0.32, 0.18),
      new THREE.Vector2(0.38, 0.52),
      new THREE.Vector2(0.56, 0.92),
      new THREE.Vector2(0.76, 1.15),
      new THREE.Vector2(0.78, 1.24),
      new THREE.Vector2(0.68, 1.24)
    ];
    const geo = new THREE.LatheGeometry(pts, 20);
    geo.rotateX(Math.PI);
    return geo;
  }, []);

  // Draped evergreen swag garland across front & back bridge cornice
  const { swagGeoFront, swagBulbs } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const bulbs: [number, number, number][] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const x = -4.6 + t * 9.2;
      const swag = Math.abs(Math.sin(t * Math.PI * 2)) * 0.62;
      const y = 10.12 - swag;
      pts.push(new THREE.Vector3(x, y, 1.48));
      if (i % 3 === 1) {
        bulbs.push([x, y - 0.06, 1.56]);
      }
    }
    return {
      swagGeoFront: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.14, 7, false),
      swagBulbs: bulbs
    };
  }, []);

  // Icicles hanging delicately along the Gothic arch rim
  const icicleSpecs = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    for (let i = -8; i <= 8; i++) {
      const t = i / 8;
      const x = t * 4.25;
      const y = 8.92 - Math.pow(Math.abs(t), 1.55) * 2.4;
      const h = 0.35 + ((Math.abs(i * 17) % 5) * 0.12);
      arr.push([x, y - h * 0.45, 1.38, h]);
      arr.push([x, y - h * 0.45, -1.38, h * 0.85]);
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (bellRef.current) {
      const p = scrollState.progress;
      const act1Boost = 1 + (1 - THREE.MathUtils.smoothstep(p, 0.08, 0.18)) * 1.85;
      bellRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.35) * 0.14 * act1Boost;
    }
  });

  // 10 glowing ornate lantern pillars + catenary fairy-light chains linking them down the avenue
  const { avenuePillars, avenueChainGeos, avenueChainBulbs } = useMemo(() => {
    const arr: [number, number, number][] = [];
    const chainGeos: THREE.TubeGeometry[] = [];
    const chainBulbs: [number, number, number][] = [];
    const zs = [38, 32, 26, 20, 15];
    for (const z of zs) {
      arr.push([-5.2, getTerrainHeight(-5.2, z), z]);
      arr.push([5.2, getTerrainHeight(5.2, z), z]);
    }
    for (const sideX of [-5.2, 5.2]) {
      for (let i = 0; i < zs.length - 1; i++) {
        const z1 = zs[i];
        const z2 = zs[i + 1];
        const y1 = getTerrainHeight(sideX, z1) + 2.32;
        const y2 = getTerrainHeight(sideX, z2) + 2.32;
        const cPts: THREE.Vector3[] = [];
        for (let k = 0; k <= 8; k++) {
          const t = k / 8;
          const z = z1 + (z2 - z1) * t;
          const y = y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 0.55;
          cPts.push(new THREE.Vector3(sideX, y, z));
          if (k === 2 || k === 4 || k === 6) {
            chainBulbs.push([sideX, y - 0.08, z]);
          }
        }
        chainGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cPts), 12, 0.025, 4, false));
      }
    }
    return { avenuePillars: arr, avenueChainGeos: chainGeos, avenueChainBulbs: chainBulbs };
  }, []);

  return (
    <group>
      {/* ==================== CATHEDRAL STONE ARCHWAY & BELFRY ==================== */}
      <group position={[0, baseY - 0.1, 46]}>
        {/* Left & Right Massive Stone Buttress Towers + Wing Courtyard Walls */}
        {[-6.2, 6.2].map((tx, i) => (
          <group key={i} position={[tx, 0, 0]}>
            <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.55, 1.1, 3.85]} />
              <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.08} color="#7c8ea8" roughness={0.92} />
            </mesh>
            <mesh position={[0, 5.6, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.0, 9.8, 3.3]} />
              <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.09} color="#8a9cb6" roughness={0.88} />
            </mesh>

            {/* Extending Wing Stone Courtyard Wall + Wrought-Iron Fence Spikes */}
            <group position={[tx > 0 ? 3.4 : -3.4, 0, 0]}>
              <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.2, 2.5, 0.95]} />
                <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.07} color="#7c8ea8" roughness={0.92} />
              </mesh>
              <mesh position={[0, 2.56, 0]}>
                <boxGeometry args={[4.3, 0.16, 1.08]} />
                <meshStandardMaterial color="#dceaf9" roughness={0.82} />
              </mesh>
              {[-1.5, -0.75, 0, 0.75, 1.5].map((fx, fi) => (
                <mesh key={fi} position={[fx, 3.1, 0]}>
                  <cylinderGeometry args={[0.03, 0.04, 1.0, 6]} />
                  <meshStandardMaterial color="#1a222e" metalness={0.8} roughness={0.35} />
                </mesh>
              ))}
              <mesh position={[0, 3.4, 0]}>
                <boxGeometry args={[3.6, 0.06, 0.06]} />
                <meshStandardMaterial color="#1a222e" metalness={0.8} roughness={0.35} />
              </mesh>
            </group>

            {/* Outer Stepped Corner Buttresses */}
            {[
              [-1.58, -1.58],
              [1.58, -1.58],
              [-1.58, 1.58],
              [1.58, 1.58]
            ].map(([bx, bz], bi) => (
              <mesh key={bi} position={[bx, 3.2, bz]} castShadow>
                <boxGeometry args={[0.56, 6.4, 0.56]} />
                <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.06} color="#7688a2" roughness={0.92} />
              </mesh>
            ))}

            {/* Horizontal Carved Stone Belt-Course Moldings */}
            {[3.1, 7.6, 10.35].map((my, mi) => (
              <mesh key={mi} position={[0, my, 0]} castShadow>
                <boxGeometry args={[3.35, 0.28, 3.65]} />
                <meshStandardMaterial color="#a6b9d4" roughness={0.86} />
              </mesh>
            ))}

            {/* Crenellated Battlement Merlons */}
            {[-1.25, 0, 1.25].map((cx, ci) => (
              <group key={ci}>
                <mesh position={[cx, 10.75, 1.65]}>
                  <boxGeometry args={[0.62, 0.56, 0.34]} />
                  <meshStandardMaterial color="#889ab5" roughness={0.88} />
                </mesh>
                <mesh position={[cx, 10.75, -1.65]}>
                  <boxGeometry args={[0.62, 0.56, 0.34]} />
                  <meshStandardMaterial color="#889ab5" roughness={0.88} />
                </mesh>
              </group>
            ))}

            {/* Steep Slate & Snow-Blanketed Spire + Gilded Finial Cross */}
            <mesh position={[0, 12.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[2.35, 4.2, 4]} />
              <meshStandardMaterial color="#273447" roughness={0.82} />
            </mesh>
            <mesh position={[0, 12.82, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[2.18, 3.85, 4]} />
              <meshStandardMaterial color="#dceaf9" roughness={0.8} />
            </mesh>
            <mesh position={[0, 15.15, 0]}>
              <cylinderGeometry args={[0.04, 0.06, 1.15, 6]} />
              <meshStandardMaterial color="#dfb053" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 15.35, 0]}>
              <boxGeometry args={[0.52, 0.07, 0.07]} />
              <meshStandardMaterial color="#dfb053" metalness={0.85} roughness={0.25} />
            </mesh>

            {/* Recessed Stained-Glass Gothic Lancet Windows */}
            {[1.68, -1.68].map((wz, wi) => (
              <group key={wi} position={[0, 5.4, wz]} rotation={[0, wz < 0 ? Math.PI : 0, 0]}>
                <mesh position={[0, 0, -0.02]}>
                  <boxGeometry args={[1.18, 3.32, 0.24]} />
                  <meshStandardMaterial color="#516078" roughness={0.9} />
                </mesh>
                <mesh position={[0, 0, 0.11]}>
                  <planeGeometry args={[0.92, 3.04]} />
                  <meshStandardMaterial
                    map={tex.lancetWindowMap}
                    emissiveMap={tex.lancetWindowMap}
                    emissive="#ffbe6b"
                    emissiveIntensity={1.22}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0, -1.72, 0.16]}>
                  <boxGeometry args={[1.38, 0.18, 0.36]} />
                  <meshStandardMaterial color="#d8e7f8" roughness={0.84} />
                </mesh>
                <mesh position={[0, 1.75, 0.12]}>
                  <boxGeometry args={[1.32, 0.2, 0.28]} />
                  <meshStandardMaterial color="#8a9cb6" roughness={0.88} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* True Sculpted Gothic Pointed Arch Span */}
        <mesh geometry={gothicArchGeo} castShadow receiveShadow>
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.09} color="#8a9cb6" roughness={0.88} />
        </mesh>
        <mesh position={[0, 9.25, 1.38]} castShadow>
          <boxGeometry args={[0.72, 1.05, 0.36]} />
          <meshStandardMaterial color="#b3c4dc" roughness={0.82} />
        </mesh>
        <mesh position={[0, 10.35, 0]} castShadow>
          <boxGeometry args={[10.5, 0.26, 2.95]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.82} />
        </mesh>

        {/* Draped Evergreen Swag Garland + Crimson Bows + Twinkling Bulbs across Bridge */}
        <mesh geometry={swagGeoFront}>
          <meshStandardMaterial color="#18543d" roughness={0.82} />
        </mesh>
        {[-4.4, 0, 4.4].map((bx, bi) => (
          <mesh key={bi} position={[bx, 10.02, 1.56]}>
            <boxGeometry args={[0.38, 0.32, 0.14]} />
            <meshStandardMaterial color="#b82432" roughness={0.62} />
          </mesh>
        ))}
        {swagBulbs.map((bp, bi) => (
          <mesh key={bi} position={bp}>
            <sphereGeometry args={[0.075, 6, 6]} />
            <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        ))}

        {/* Glistening Crystal Icicles under the Arch */}
        {icicleSpecs.map(([x, y, z, h], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.075, h, 5]} />
            <meshPhysicalMaterial color="#c8ebff" roughness={0.12} metalness={0.05} transparent opacity={0.76} clearcoat={1} />
          </mesh>
        ))}

        {/* Central Belfry Peak & Intricate Stained-Glass Rose Window */}
        <mesh position={[0, 12.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 3.8, 2.4]} />
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.08} color="#8698b3" roughness={0.88} />
        </mesh>
        <mesh position={[0, 14.22, 0]}>
          <boxGeometry args={[4.95, 0.26, 2.75]} />
          <meshStandardMaterial color="#a6b9d4" roughness={0.85} />
        </mesh>
        <mesh position={[0, 15.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.5, 2.9, 4]} />
          <meshStandardMaterial color="#dceaf9" roughness={0.82} />
        </mesh>
        <mesh position={[0, 17.65, 0]}>
          <cylinderGeometry args={[0.045, 0.07, 1.35, 6]} />
          <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 17.95, 0]}>
          <boxGeometry args={[0.68, 0.08, 0.08]} />
          <meshStandardMaterial color="#e5ba5c" metalness={0.88} roughness={0.22} />
        </mesh>

        {/* Intricate Stained-Glass Rose Window (Front & Back) with 3D Stone Tracery */}
        {[1.25, -1.25].map((rz, ri) => (
          <group key={ri} position={[0, 12.25, rz]} rotation={[0, rz < 0 ? Math.PI : 0, 0]}>
            <mesh>
              <circleGeometry args={[1.28, 32]} />
              <meshStandardMaterial
                map={tex.roseWindowMap}
                emissiveMap={tex.roseWindowMap}
                emissive="#ffd27d"
                emissiveIntensity={1.25}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <torusGeometry args={[1.3, 0.14, 10, 32]} />
              <meshStandardMaterial color="#424f63" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <torusGeometry args={[0.56, 0.055, 8, 24]} />
              <meshStandardMaterial color="#2a3342" roughness={0.85} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((s) => (
              <mesh key={s} position={[0, 0, 0.045]} rotation={[0, 0, (s * Math.PI) / 6]}>
                <boxGeometry args={[2.52, 0.055, 0.06]} />
                <meshStandardMaterial color="#2a3342" roughness={0.85} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Swinging Flared Bronze Christmas Bell beneath the Arch */}
        <group ref={bellRef} position={[0, 8.95, 0]}>
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[1.2, 0.24, 0.28]} />
            <meshStandardMaterial color="#3b2618" roughness={0.9} />
          </mesh>
          <mesh geometry={bellGeo} position={[0, -0.18, 0]} castShadow>
            <meshStandardMaterial color="#e0b254" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, -1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.74, 0.045, 8, 24]} />
            <meshStandardMaterial color="#f5d178" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, -1.42, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.25} toneMapped={false} />
          </mesh>
        </group>

        <pointLight position={[0, 7.2, 0.5]} color="#ffbe6e" intensity={22} distance={38} decay={2} />
      </group>

      {/* ==================== 10 ORNATE WREATHED LANTERN PILLARS & CATENARY CHAINS ==================== */}
      {avenueChainGeos.map((geo, i) => (
        <mesh key={`achain-${i}`} geometry={geo}>
          <meshStandardMaterial color="#18543d" roughness={0.85} />
        </mesh>
      ))}
      {avenueChainBulbs.map((p, i) => (
        <mesh key={`abulb-${i}`} position={p}>
          <sphereGeometry args={[0.075, 6, 6]} />
          <meshStandardMaterial color="#ffe8ad" emissive="#ffc054" emissiveIntensity={1.55} toneMapped={false} />
        </mesh>
      ))}
      {avenuePillars.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.44, 0.72]} />
            <meshStandardMaterial map={tex.stoneMap} color="#7688a2" roughness={0.92} />
          </mesh>
          <mesh position={[0, 1.32, 0]} castShadow>
            <boxGeometry args={[0.48, 1.85, 0.48]} />
            <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.05} color="#889ab5" roughness={0.9} />
          </mesh>
          <mesh position={[0, 2.3, 0]}>
            <boxGeometry args={[0.64, 0.16, 0.64]} />
            <meshStandardMaterial color="#c9ddf2" roughness={0.84} />
          </mesh>
          <mesh position={[0, 1.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.31, 0.08, 7, 14]} />
            <meshStandardMaterial color="#18543d" roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.82, 0.34]}>
            <boxGeometry args={[0.16, 0.16, 0.08]} />
            <meshStandardMaterial color="#b82534" roughness={0.65} />
          </mesh>
          <mesh position={[0, 2.66, 0]}>
            <cylinderGeometry args={[0.2, 0.15, 0.46, 6]} />
            <meshStandardMaterial color="#ffe7b3" emissive="#ffb856" emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, k) => (
            <mesh key={k} position={[Math.cos(a) * 0.21, 2.66, Math.sin(a) * 0.21]}>
              <cylinderGeometry args={[0.018, 0.018, 0.52, 4]} />
              <meshStandardMaterial color="#1c232e" metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 2.98, 0]}>
            <coneGeometry args={[0.3, 0.28, 6]} />
            <meshStandardMaterial color="#1f2836" metalness={0.75} roughness={0.38} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
