import { useMemo } from 'react';
import * as THREE from 'three';
import { getTerrainHeight } from '../../world/terrain';
import { getProceduralTextures } from '../proceduralTextures';

// North Star Covered Wooden Alpine Bridge spanning the western pass at (-46, 22)
export function CoveredBridge() {
  const baseY = useMemo(() => getTerrainHeight(-46, 22), []);
  const tex = useMemo(() => getProceduralTextures(), []);

  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-2.35, 0);
    shape.lineTo(2.35, 0);
    shape.lineTo(0, 2.15);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
    geo.translate(0, 0, -0.12);
    return geo;
  }, []);

  return (
    <group position={[-46, baseY + 0.35, 22]} rotation={[0, 0.22, 0]}>
      {/* Twin Stone Bridge Abutments */}
      {[-7.2, 7.2].map((ax, i) => (
        <mesh key={i} position={[ax, -1.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 3.2, 5.2]} />
          <meshStandardMaterial map={tex.stoneMap} bumpMap={tex.stoneBump} bumpScale={0.08} color="#7687a1" roughness={0.92} />
        </mesh>
      ))}

      {/* Heavy Timber Deck Floor */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.8, 0.38, 4.4]} />
        <meshStandardMaterial map={tex.timberMap} color="#8c5f3f" roughness={0.88} />
      </mesh>

      {/* Covered Timber Side Walls with 4 Warm Illuminated Lattice Windows on Both Sides */}
      {[-2.15, 2.15].map((wz, si) => (
        <group key={si} position={[0, 1.85, wz]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[15.2, 2.95, 0.24]} />
            <meshStandardMaterial map={tex.timberMap} bumpMap={tex.timberBump} bumpScale={0.06} color="#8f3038" roughness={0.82} />
          </mesh>
          {[-4.8, -1.6, 1.6, 4.8].map((wx, wi) => (
            <group key={wi} position={[wx, 0.2, wz > 0 ? 0.14 : -0.14]} rotation={[0, wz > 0 ? 0 : Math.PI, 0]}>
              <mesh>
                <planeGeometry args={[1.45, 1.15]} />
                <meshStandardMaterial color="#ffe5ad" emissive="#ffa945" emissiveIntensity={1.45} toneMapped={false} />
              </mesh>
              <mesh position={[0, 0, 0.02]}>
                <boxGeometry args={[1.48, 0.07, 0.03]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0, 0.02]}>
                <boxGeometry args={[0.07, 1.18, 0.03]} />
                <meshStandardMaterial color="#2b1b12" roughness={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Steep Snow-Blanketed Pitched Roof Slopes */}
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 4.35, side * 1.28]} rotation={[side * 0.72, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[16.4, 0.2, 3.65]} />
            <meshStandardMaterial color="#273447" roughness={0.84} />
          </mesh>
          <mesh position={[0, 0.17, 0]} receiveShadow>
            <boxGeometry args={[16.3, 0.18, 3.6]} />
            <meshStandardMaterial color="#e0eefb" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Front & Back Triangular Gable Pediments + Glowing Portal Lanterns */}
      {[-7.6, 7.6].map((ex, i) => (
        <group key={i} position={[ex, 3.3, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={gableGeo}>
            <meshStandardMaterial map={tex.timberMap} color="#7d2830" roughness={0.84} />
          </mesh>
          {/* Portal Evergreen Wreath */}
          <mesh position={[0, 0.85, ex > 0 ? 0.16 : -0.16]}>
            <torusGeometry args={[0.35, 0.09, 7, 16]} />
            <meshStandardMaterial color="#18543d" roughness={0.8} />
          </mesh>
          {/* Hanging Warm Portal Lantern */}
          <mesh position={[0, -0.35, ex > 0 ? 0.22 : -0.22]}>
            <cylinderGeometry args={[0.18, 0.14, 0.36, 6]} />
            <meshStandardMaterial color="#ffe8ad" emissive="#ffb852" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        </group>
      ))}

      <pointLight position={[0, 2.4, 0]} color="#ffb85c" intensity={14} distance={22} decay={2} />
    </group>
  );
}
