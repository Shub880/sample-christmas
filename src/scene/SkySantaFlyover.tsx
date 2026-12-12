import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Magical Santa's Sleigh & Reindeer Flyover soaring high across the aurora sky,
 * leaving a crisp golden stardust ribbon trail across the northern alpine ridge.
 */
export function SkySantaFlyover() {
  const sleighGroupRef = useRef<THREE.Group>(null);
  const trailRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const curve = useMemo(() => {
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-125, 48, -82),
        new THREE.Vector3(-55, 56, -74),
        new THREE.Vector3(0, 62, -68),
        new THREE.Vector3(58, 55, -76),
        new THREE.Vector3(128, 46, -86)
      ],
      false
    );
  }, []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpNext = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Graceful 26-second flyover loop across the aurora sky
    const u = (t * 0.038 + 0.15) % 1;
    const uNext = Math.min(0.999, u + 0.008);
    curve.getPointAt(u, tmpPos);
    curve.getPointAt(uNext, tmpNext);

    if (sleighGroupRef.current) {
      sleighGroupRef.current.position.copy(tmpPos);
      sleighGroupRef.current.position.y += Math.sin(t * 2.2) * 0.65;
      sleighGroupRef.current.lookAt(tmpNext);
    }

    if (trailRef.current) {
      for (let i = 0; i < 36; i++) {
        const backU = u - i * 0.0065;
        if (backU < 0.002) {
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          trailRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        curve.getPointAt(backU, tmpPos);
        const fade = 1 - i / 36;
        dummy.position.set(
          tmpPos.x + Math.sin(t * 3.0 + i * 0.7) * 0.55 * (1 - fade),
          tmpPos.y + Math.cos(t * 2.6 + i * 0.9) * 0.45 * (1 - fade) - (1 - fade) * 1.1,
          tmpPos.z
        );
        dummy.rotation.set(t * 2 + i, t * 3, 0);
        dummy.scale.setScalar(fade * 0.28);
        dummy.updateMatrix();
        trailRef.current.setMatrixAt(i, dummy.matrix);
      }
      trailRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Glowing Golden Sky Sleigh + 4-Reindeer Silhouette */}
      <group ref={sleighGroupRef}>
        {/* Sleigh body */}
        <mesh position={[0, 0, -1.6]}>
          <boxGeometry args={[1.35, 0.72, 2.2]} />
          <meshBasicMaterial color="#ffe49e" toneMapped={false} />
        </mesh>
        {/* Curved runners */}
        {[-0.62, 0.62].map((rx, i) => (
          <mesh key={i} position={[rx, -0.42, -1.5]}>
            <boxGeometry args={[0.1, 0.12, 2.6]} />
            <meshBasicMaterial color="#ffd166" toneMapped={false} />
          </mesh>
        ))}
        {/* 4 glowing prancing reindeer pairs ahead */}
        {[1.2, 2.9, 4.6, 6.3].map((rz, idx) => (
          <group key={idx} position={[0, Math.sin(idx * 1.3) * 0.25, rz]}>
            <mesh position={[-0.45, 0, 0]}>
              <boxGeometry args={[0.38, 0.52, 1.05]} />
              <meshBasicMaterial color="#fff1c4" toneMapped={false} />
            </mesh>
            <mesh position={[0.45, 0, 0]}>
              <boxGeometry args={[0.38, 0.52, 1.05]} />
              <meshBasicMaterial color="#fff1c4" toneMapped={false} />
            </mesh>
            {/* Glowing red nose on lead reindeer */}
            {idx === 3 && (
              <mesh position={[0, 0.16, 0.72]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshBasicMaterial color="#ff4757" toneMapped={false} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Shimmering Golden Stardust Ribbon Trail */}
      <instancedMesh ref={trailRef} args={[undefined, undefined, 36]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color="#ffe399"
          transparent
          opacity={0.88}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}
