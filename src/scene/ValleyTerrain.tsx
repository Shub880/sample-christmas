import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { fbm2, getTerrainHeight, isClearedForStructure } from '../world/terrain';
import { useValleyStore } from '../store/useValleyStore';

export function ValleyTerrain() {
  const flyToPoint = useValleyStore((s) => s.flyToPoint);

  // Sculpted 260x260 continuous valley + mountain ring with snow/rock vertex coloring
  const terrainGeo = useMemo(() => {
    const size = 260;
    const segs = 160;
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
    const snowBright = new THREE.Color('#c9daf0');
    const snowShadow = new THREE.Color('#7f9bc0');
    const alpineRock = new THREE.Color('#1d2738');
    const pathTint = new THREE.Color('#9ab0cc');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = norm.getY(i);

      // Steep cliff faces show dark basalt rock; gentle slopes hold crisp snow
      const rockMix = THREE.MathUtils.smoothstep(0.76 - ny, 0.0, 0.28);
      const drift = fbm2(x * 0.09, z * 0.09, 2) * 0.5 + 0.5;
      tmp.copy(snowShadow).lerp(snowBright, 0.45 + drift * 0.55);

      // Slightly darker lakebed beneath ice
      if (y < -0.5) {
        tmp.lerp(new THREE.Color('#132942'), 0.72);
      }

      // Subtle packed-snow path tone
      const onPath =
        (Math.abs(z + 2) < 2.3 && x > -26 && x < -10) ||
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

  // 240 Instanced multi-tier snow-dusted alpine pine trees encircling the valley
  const { treeData } = useMemo(() => {
    const items: { x: number; y: number; z: number; s: number; rot: number }[] = [];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    let attempts = 0;
    while (items.length < 245 && attempts < 2200) {
      attempts++;
      const angle = rand() * Math.PI * 2;
      const radius = 19 + Math.pow(rand(), 0.78) * 58;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius - 8;

      if (isClearedForStructure(x, z)) continue;
      const y = getTerrainHeight(x, z);
      if (y < 0.1 || y > 22) continue;

      // Avoid clumping too tightly
      let tooClose = false;
      for (let j = 0; j < items.length; j++) {
        if (Math.hypot(items[j].x - x, items[j].z - z) < 3.1) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      items.push({
        x,
        y: y - 0.25,
        z,
        s: 0.75 + rand() * 0.95,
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
      // Trunk
      dummy.position.set(t.x, t.y + 1.1 * t.s, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.s, t.s, t.s);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      // Bottom evergreen tier
      dummy.position.set(t.x, t.y + 2.6 * t.s, t.z);
      dummy.updateMatrix();
      tier1Ref.current?.setMatrixAt(i, dummy.matrix);

      // Middle tier
      dummy.position.set(t.x, t.y + 4.3 * t.s, t.z);
      dummy.updateMatrix();
      tier2Ref.current?.setMatrixAt(i, dummy.matrix);

      // Top tier
      dummy.position.set(t.x, t.y + 5.75 * t.s, t.z);
      dummy.updateMatrix();
      tier3Ref.current?.setMatrixAt(i, dummy.matrix);

      // Crisp snow cap crowning the top tier
      dummy.position.set(t.x, t.y + 6.15 * t.s, t.z);
      dummy.updateMatrix();
      snowCapRef.current?.setMatrixAt(i, dummy.matrix);
    });

    [trunkRef, tier1Ref, tier2Ref, tier3Ref, snowCapRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [treeData]);

  // Subtle wind sway for the upper pine boughs
  useFrame((state) => {
    const sway = Math.sin(state.clock.elapsedTime * 0.65) * 0.012;
    if (tier3Ref.current) tier3Ref.current.rotation.z = sway;
    if (snowCapRef.current) snowCapRef.current.rotation.z = sway;
  });

  // Double-click any snowy terrain spot to glide the camera smoothly there
  const handleDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const pt = e.point;
    if (Math.hypot(pt.x, pt.z) > 74) return;
    flyToPoint([pt.x + 8, pt.y + 5.5, pt.z + 11], [pt.x, pt.y + 1.6, pt.z]);
  };

  return (
    <group>
      {/* Continuous snow & alpine mountain terrain */}
      <mesh geometry={terrainGeo} receiveShadow onDoubleClick={handleDoubleClick}>
        <meshStandardMaterial vertexColors roughness={0.86} metalness={0.04} />
      </mesh>

      {/* 245 Instanced Alpine Pines (5 draw calls total for the whole forest!) */}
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
