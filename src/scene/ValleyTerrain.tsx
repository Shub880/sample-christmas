import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { fbm2, getTerrainHeight, isClearedForStructure } from '../world/terrain';
import { useValleyStore } from '../store/useValleyStore';

export function ValleyTerrain() {
  const flyToPoint = useValleyStore((s) => s.flyToPoint);

  // Expanded 360x360 sculpted alpine snow & basalt mountain valley
  const terrainGeo = useMemo(() => {
    const size = 360;
    const segs = 184;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getTerrainHeight(x, z));
    }
    geo.computeVertexNormals();

    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const snowBright = new THREE.Color('#cce0f5');
    const snowShadow = new THREE.Color('#7f9cc2');
    const alpineRock = new THREE.Color('#1d2738');
    const pathTint = new THREE.Color('#97aecb');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = norm.getY(i);

      const rockMix = THREE.MathUtils.smoothstep(0.76 - ny, 0.0, 0.28);
      const drift = fbm2(x * 0.08, z * 0.08, 2) * 0.5 + 0.5;
      tmp.copy(snowShadow).lerp(snowBright, 0.46 + drift * 0.54);

      if (y < -0.5) {
        tmp.lerp(new THREE.Color('#122842'), 0.72);
      }

      const onPath =
        (Math.abs(x) < 2.8 && z > 12 && z < 56) ||
        (Math.abs(z + 2) < 2.3 && x > -28 && x < -10) ||
        (Math.abs(x) < 2.1 && z < -11 && z > -48);
      if (onPath && y > -0.1) {
        tmp.lerp(pathTint, 0.45);
      }

      tmp.lerp(alpineRock, rockMix);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  // 360 Instanced Multi-Tier Snow-Dusted Alpine Pine Trees across the expanded valley
  const { treeData } = useMemo(() => {
    const items: { x: number; y: number; z: number; s: number; rot: number }[] = [];
    let seed = 2026;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    let attempts = 0;
    while (items.length < 360 && attempts < 3600) {
      attempts++;
      const angle = rand() * Math.PI * 2;
      const radius = 20 + Math.pow(rand(), 0.78) * 78;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius - 4;

      if (isClearedForStructure(x, z)) continue;
      const y = getTerrainHeight(x, z);
      if (y < 0.1 || y > 24) continue;

      let tooClose = false;
      for (let j = 0; j < items.length; j++) {
        if (Math.hypot(items[j].x - x, items[j].z - z) < 3.2) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      items.push({
        x,
        y: y - 0.25,
        z,
        s: 0.75 + rand() * 1.05,
        rot: rand() * Math.PI * 2
      });
    }
    return { treeData: items };
  }, []);

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const tier1Ref = useRef<THREE.InstancedMesh>(null);
  const tier2Ref = useRef<THREE.InstancedMesh>(null);
  const tier3Ref = useRef<THREE.InstancedMesh>(null);
  const snowCapRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    treeData.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 1.1 * t.s, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 2.6 * t.s, t.z);
      dummy.updateMatrix();
      tier1Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 4.3 * t.s, t.z);
      dummy.updateMatrix();
      tier2Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 5.75 * t.s, t.z);
      dummy.updateMatrix();
      tier3Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 6.15 * t.s, t.z);
      dummy.updateMatrix();
      snowCapRef.current?.setMatrixAt(i, dummy.matrix);
    });

    [trunkRef, tier1Ref, tier2Ref, tier3Ref, snowCapRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [treeData]);

  useFrame((state) => {
    const sway = Math.sin(state.clock.elapsedTime * 0.65) * 0.012;
    if (tier3Ref.current) tier3Ref.current.rotation.z = sway;
    if (snowCapRef.current) snowCapRef.current.rotation.z = sway;
  });

  const handleDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const pt = e.point;
    if (Math.hypot(pt.x, pt.z) > 95) return;
    flyToPoint([pt.x + 8, pt.y + 5.5, pt.z + 11], [pt.x, pt.y + 1.6, pt.z]);
  };

  return (
    <group>
      <mesh geometry={terrainGeo} receiveShadow onDoubleClick={handleDoubleClick}>
        <meshStandardMaterial vertexColors roughness={0.86} metalness={0.04} />
      </mesh>

      <instancedMesh ref={trunkRef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.28, 2.2, 6]} />
        <meshStandardMaterial color="#2b1e16" roughness={0.95} />
      </instancedMesh>

      <instancedMesh ref={tier1Ref} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <coneGeometry args={[1.95, 2.9, 7]} />
        <meshStandardMaterial color="#164636" roughness={0.84} />
      </instancedMesh>

      <instancedMesh ref={tier2Ref} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <coneGeometry args={[1.48, 2.5, 7]} />
        <meshStandardMaterial color="#1c5442" roughness={0.82} />
      </instancedMesh>

      <instancedMesh ref={tier3Ref} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <coneGeometry args={[1.0, 2.0, 7]} />
        <meshStandardMaterial color="#23644f" roughness={0.8} />
      </instancedMesh>

      <instancedMesh ref={snowCapRef} args={[undefined, undefined, treeData.length]} receiveShadow>
        <coneGeometry args={[0.78, 1.35, 7]} />
        <meshStandardMaterial color="#d9e7f8" roughness={0.78} />
      </instancedMesh>
    </group>
  );
}
