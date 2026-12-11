import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const TRAIL_COUNT = 54;

export function CursorTrail() {
  const { camera, pointer } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const headPos = useRef(new THREE.Vector3());
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(TRAIL_COUNT * 3);
    const col = new Float32Array(TRAIL_COUNT * 3);
    const gold = new THREE.Color('#ffe4a0');
    const cyan = new THREE.Color('#6ef2ff');
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const t = i / TRAIL_COUNT;
      const c = gold.clone().lerp(cyan, t);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  const dotTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,230,170,0.45)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    // Project pointer 9 units ahead of the camera in 3D space
    tmpVec.set(pointer.x, pointer.y, 0.5).unproject(camera);
    const dir = tmpVec.sub(camera.position).normalize();
    const target = camera.position.clone().addScaledVector(dir, 9.5);
    headPos.current.lerp(target, Math.min(1, delta * 14));

    const arr = pointsRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = TRAIL_COUNT - 1; i > 0; i--) {
      arr[i * 3] += (arr[(i - 1) * 3] - arr[i * 3]) * 0.42;
      arr[i * 3 + 1] += (arr[(i - 1) * 3 + 1] - arr[i * 3 + 1]) * 0.42;
      arr[i * 3 + 2] += (arr[(i - 1) * 3 + 2] - arr[i * 3 + 2]) * 0.42;
    }
    arr[0] = headPos.current.x;
    arr[1] = headPos.current.y;
    arr[2] = headPos.current.z;
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.28}
        vertexColors
        map={dotTex}
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
