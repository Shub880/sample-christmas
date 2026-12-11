import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { fbm2, getTerrainHeight, isClearedForStructure } from '../world/terrain';
import { useValleyStore } from '../store/useValleyStore';
import { getProceduralTextures } from './proceduralTextures';

// Create organically fluted star-branched alpine spruce bough geometry for instanced pines
function createFlutedPineTier(radius: number, height: number, lobes = 8): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, lobes * 2, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.04) {
      const a = Math.atan2(z, x);
      const flute = 1.0 + Math.cos(a * lobes) * 0.18;
      const hFrac = (y + height * 0.5) / height;
      const droop = (1 - hFrac) * Math.max(0, Math.cos(a * lobes)) * 0.22;
      pos.setX(i, x * flute);
      pos.setZ(i, z * flute);
      pos.setY(i, y - droop);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function ValleyTerrain() {
  const flyToPoint = useValleyStore((s) => s.flyToPoint);
  const tex = useMemo(() => getProceduralTextures(), []);

  // Expanded 360x360 sculpted alpine snow & basalt mountain valley
  const terrainGeo = useMemo(() => {
    const size = 440;
    const segs = 192;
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
    const snowBright = new THREE.Color('#d2e4f8');
    const snowShadow = new THREE.Color('#819ec4');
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
        tmp.lerp(new THREE.Color('#15304d'), 0.72);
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

  // Fluted organic spruce geometries for instanced alpine forest
  const pineGeos = useMemo(() => ({
    tier1: createFlutedPineTier(2.05, 2.95, 8),
    tier2: createFlutedPineTier(1.56, 2.55, 8),
    tier3: createFlutedPineTier(1.06, 2.05, 7),
    snow1: createFlutedPineTier(1.55, 1.35, 8),
    snow2: createFlutedPineTier(1.16, 1.2, 8),
    snow3: createFlutedPineTier(0.84, 1.38, 7)
  }), []);

  // 360 Instanced Multi-Tier Snow-Laden Alpine Spruce Trees across the expanded valley
  const { treeData } = useMemo(() => {
    const items: { x: number; y: number; z: number; s: number; rot: number }[] = [];
    let seed = 2026;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    let attempts = 0;
    while (items.length < 440 && attempts < 4400) {
      attempts++;
      const angle = rand() * Math.PI * 2;
      const radius = 20 + Math.pow(rand(), 0.78) * 94;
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
  const snow1Ref = useRef<THREE.InstancedMesh>(null);
  const snow2Ref = useRef<THREE.InstancedMesh>(null);
  const snow3Ref = useRef<THREE.InstancedMesh>(null);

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

      dummy.position.set(t.x, t.y + 3.2 * t.s, t.z);
      dummy.updateMatrix();
      snow1Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 4.3 * t.s, t.z);
      dummy.rotation.set(0, t.rot + 0.4, 0);
      dummy.updateMatrix();
      tier2Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 4.82 * t.s, t.z);
      dummy.updateMatrix();
      snow2Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 5.75 * t.s, t.z);
      dummy.rotation.set(0, t.rot + 0.8, 0);
      dummy.updateMatrix();
      tier3Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 6.18 * t.s, t.z);
      dummy.updateMatrix();
      snow3Ref.current?.setMatrixAt(i, dummy.matrix);
    });

    [trunkRef, tier1Ref, tier2Ref, tier3Ref, snow1Ref, snow2Ref, snow3Ref].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  }, [treeData]);

  useFrame((state) => {
    const sway = Math.sin(state.clock.elapsedTime * 0.65) * 0.011;
    if (tier3Ref.current) tier3Ref.current.rotation.z = sway;
    if (snow3Ref.current) snow3Ref.current.rotation.z = sway;
  });

  const handleDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const pt = e.point;
    if (Math.hypot(pt.x, pt.z) > 95) return;
    flyToPoint([pt.x + 8, pt.y + 5.5, pt.z + 11], [pt.x, pt.y + 1.6, pt.z]);
  };

  return (
    <group>
      {/* Sculpted Alpine Snow Valley with Wind-Swept Micro-Sparkle Bump Map */}
      <mesh geometry={terrainGeo} receiveShadow onDoubleClick={handleDoubleClick}>
        <meshStandardMaterial
          vertexColors
          bumpMap={tex.snowBump}
          bumpScale={0.14}
          roughness={0.82}
          metalness={0.06}
        />
      </mesh>

      <instancedMesh ref={trunkRef} args={[undefined, undefined, treeData.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.16, 0.28, 2.2, 6]} />
        <meshStandardMaterial color="#2b1e16" roughness={0.95} />
      </instancedMesh>

      <instancedMesh ref={tier1Ref} args={[pineGeos.tier1, undefined, treeData.length]} castShadow receiveShadow>
        <meshStandardMaterial color="#144535" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={snow1Ref} args={[pineGeos.snow1, undefined, treeData.length]} receiveShadow>
        <meshStandardMaterial color="#d8e7f8" roughness={0.78} />
      </instancedMesh>

      <instancedMesh ref={tier2Ref} args={[pineGeos.tier2, undefined, treeData.length]} castShadow receiveShadow>
        <meshStandardMaterial color="#1a5341" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={snow2Ref} args={[pineGeos.snow2, undefined, treeData.length]} receiveShadow>
        <meshStandardMaterial color="#dceaf9" roughness={0.78} />
      </instancedMesh>

      <instancedMesh ref={tier3Ref} args={[pineGeos.tier3, undefined, treeData.length]} castShadow receiveShadow>
        <meshStandardMaterial color="#21634e" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={snow3Ref} args={[pineGeos.snow3, undefined, treeData.length]} receiveShadow>
        <meshStandardMaterial color="#e0eefb" roughness={0.76} />
      </instancedMesh>
    </group>
  );
}
