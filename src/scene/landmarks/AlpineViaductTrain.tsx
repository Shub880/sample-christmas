import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Soaring 11-Arch Stone Alpine Viaduct + Animated Midnight Christmas Steam Train
// Gliding high across the snow-dusted northwestern canyon with warm illuminated passenger carriages!
export function AlpineViaductTrain() {
  const trainGroupRef = useRef<THREE.Group>(null);
  const steamRef = useRef<THREE.Group>(null);

  // Viaduct runs diagonally from (-78, 16, -24) to (-16, 16, -78)
  const start = useMemo(() => new THREE.Vector3(-82, 16.5, -18), []);
  const end = useMemo(() => new THREE.Vector3(-12, 16.5, -80), []);
  const dir = useMemo(() => end.clone().sub(start).normalize(), [start, end]);
  const length = useMemo(() => start.distanceTo(end), [start, end]);
  const mid = useMemo(() => start.clone().add(end).multiplyScalar(0.5), [start, end]);
  const yaw = useMemo(() => Math.atan2(dir.x, dir.z), [dir]);

  const pierOffsets = useMemo(() => {
    const arr: number[] = [];
    const count = 11;
    for (let i = 0; i < count; i++) {
      arr.push(-length / 2 + (i / (count - 1)) * length);
    }
    return arr;
  }, [length]);

  const steamOffsets = useMemo(() => [0, 0.17, 0.34, 0.51, 0.68, 0.85], []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // Train loops smoothly across the viaduct every ~26 seconds
    const progress = ((t * 0.042 + 0.35) % 1.35) - 0.18;
    if (trainGroupRef.current) {
      const pos = start.clone().lerp(end, progress);
      trainGroupRef.current.position.set(pos.x, pos.y + 0.68, pos.z);
    }
    if (steamRef.current) {
      steamRef.current.children.forEach((child, i) => {
        const p = (t * 0.55 + steamOffsets[i]) % 1;
        child.position.set(0, 2.3 + p * 3.8, -p * 7.2);
        child.scale.setScalar(0.32 + p * 1.35);
        const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.opacity = Math.sin(p * Math.PI) * 0.34;
      });
    }
  });

  return (
    <group>
      {/* ==================== 11-ARCH STONE ALPINE VIADUCT ==================== */}
      <group position={[mid.x, mid.y, mid.z]} rotation={[0, yaw, 0]}>
        {/* Main Stone Track Deck */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.9, length]} />
          <meshStandardMaterial color="#465368" roughness={0.92} />
        </mesh>
        {/* Snow-Dusted Side Parapet Walls */}
        {[-1.55, 1.55].map((px, i) => (
          <group key={i}>
            <mesh position={[px, 0.72, 0]} castShadow>
              <boxGeometry args={[0.28, 0.75, length]} />
              <meshStandardMaterial color="#55637a" roughness={0.9} />
            </mesh>
            <mesh position={[px, 1.15, 0]}>
              <boxGeometry args={[0.3, 0.14, length]} />
              <meshStandardMaterial color="#d8e7f8" roughness={0.84} />
            </mesh>
          </group>
        ))}

        {/* Tall Stone Viaduct Piers & Arch Keystones */}
        {pierOffsets.map((zOff, i) => (
          <group key={i} position={[0, -9.2, zOff]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.1, 18.0, 1.65]} />
              <meshStandardMaterial color="#3c475a" roughness={0.94} />
            </mesh>
            {/* Warm viaduct pier sconce lantern */}
            {i % 2 === 1 && (
              <mesh position={[1.72, 8.6, 0]}>
                <sphereGeometry args={[0.18, 8, 8]} />
                <meshStandardMaterial
                  color="#ffe5ad"
                  emissive="#ffb654"
                  emissiveIntensity={1.5}
                  toneMapped={false}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* ==================== MOVING MIDNIGHT CHRISTMAS EXPRESS TRAIN ==================== */}
      <group ref={trainGroupRef} rotation={[0, yaw, 0]}>
        {/* Steam Locomotive Engine */}
        <group position={[0, 0, 0]}>
          {/* Boiler */}
          <mesh position={[0, 1.15, 0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.72, 0.72, 3.6, 14]} />
            <meshStandardMaterial color="#1b2430" metalness={0.65} roughness={0.35} />
          </mesh>
          {/* Brass Boiler Bands */}
          {[-0.2, 0.9, 1.9].map((bz, i) => (
            <mesh key={i} position={[0, 1.15, bz]}>
              <torusGeometry args={[0.74, 0.04, 6, 18]} />
              <meshStandardMaterial color="#d4a54a" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
          {/* Engineer Cab */}
          <mesh position={[0, 1.55, -1.5]} castShadow>
            <boxGeometry args={[1.75, 1.85, 1.6]} />
            <meshStandardMaterial color="#7d1f2a" roughness={0.6} />
          </mesh>
          {/* Cab Warm Glowing Window */}
          {[-0.9, 0.9].map((cx, i) => (
            <mesh key={i} position={[cx, 1.75, -1.5]} rotation={[0, cx > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
              <planeGeometry args={[0.85, 0.75]} />
              <meshStandardMaterial color="#ffe4a6" emissive="#ffa844" emissiveIntensity={1.5} toneMapped={false} />
            </mesh>
          ))}
          {/* Tall Smoke Funnel */}
          <mesh position={[0, 2.05, 2.0]} castShadow>
            <cylinderGeometry args={[0.26, 0.18, 1.1, 10]} />
            <meshStandardMaterial color="#181f29" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Glowing Brass Headlamp */}
          <mesh position={[0, 1.25, 2.65]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#fff3cf" emissive="#ffd478" emissiveIntensity={1.85} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 1.5, 4.2]} color="#ffd585" intensity={18} distance={26} decay={2} />

          {/* Billowing White Steam Plume */}
          <group ref={steamRef}>
            {steamOffsets.map((_, i) => (
              <mesh key={i}>
                <dodecahedronGeometry args={[0.68, 1]} />
                <meshStandardMaterial color="#d9e7f8" transparent opacity={0.28} roughness={1} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>

        {/* 4 Illuminated Warm Holiday Passenger Carriages */}
        {[1, 2, 3, 4].map((idx) => (
          <group key={idx} position={[0, 0, -idx * 5.6 - 0.6]}>
            {/* Carriage Body (Crimson & Pine Gold trim) */}
            <mesh position={[0, 1.32, 0]} castShadow>
              <boxGeometry args={[1.76, 1.75, 4.8]} />
              <meshStandardMaterial color={idx % 2 === 1 ? '#7d1d29' : '#164536'} roughness={0.62} />
            </mesh>
            {/* Snow-Dusted Curved Roof */}
            <mesh position={[0, 2.28, 0]}>
              <boxGeometry args={[1.88, 0.24, 4.95]} />
              <meshStandardMaterial color="#d8e7f8" roughness={0.82} />
            </mesh>
            {/* 4 Warm Glowing Passenger Windows on Both Sides */}
            {[-1.55, -0.52, 0.52, 1.55].map((wz, wIdx) => (
              <group key={wIdx}>
                <mesh position={[0.9, 1.48, wz]} rotation={[0, Math.PI / 2, 0]}>
                  <planeGeometry args={[0.72, 0.72]} />
                  <meshStandardMaterial
                    color="#ffe4ad"
                    emissive="#ffa844"
                    emissiveIntensity={1.5}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[-0.9, 1.48, wz]} rotation={[0, -Math.PI / 2, 0]}>
                  <planeGeometry args={[0.72, 0.72]} />
                  <meshStandardMaterial
                    color="#ffe4ad"
                    emissive="#ffa844"
                    emissiveIntensity={1.5}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
