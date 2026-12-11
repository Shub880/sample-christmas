import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KEEPSAKES, Keepsake, WishLantern } from '../data/valleyData';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

function KeepsakeBeacon({ item, discovered }: { item: Keepsake; discovered: boolean }) {
  const openKeepsake = useValleyStore((s) => s.openKeepsake);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = item.position[1] + Math.sin(t * 1.9 + item.position[0]) * 0.16;
    groupRef.current.rotation.y = t * 0.75;
    const targetScale = hovered ? 1.28 : 1.0;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
  });

  return (
    <group
      ref={groupRef}
      position={item.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        audioEngine.playChime();
        openKeepsake(item);
      }}
    >
      {/* Delicate Crystal Diamond Charm */}
      <mesh>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color={discovered ? '#9cd8f5' : '#ffe3a3'}
          emissive={discovered ? '#3d99c7' : '#ffad42'}
          emissiveIntensity={discovered ? 0.85 : 1.45}
          toneMapped={false}
          roughness={0.2}
          metalness={0.35}
        />
      </mesh>
      {/* Subtle Orbiting Brass Ring */}
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.38, 0.018, 6, 20]} />
        <meshStandardMaterial color={discovered ? '#7ec4e8' : '#ffd584'} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

function FloatingWishLantern({ wish }: { wish: WishLantern }) {
  const openWish = useValleyStore((s) => s.openWish);
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const cycle = (t * wish.speed + wish.phase * 4.0) % 26.0;
    const y = wish.origin[1] + cycle * 0.85;
    const x = wish.origin[0] + Math.sin(t * 0.35 + wish.phase) * 3.8;
    const z = wish.origin[2] + Math.cos(t * 0.28 + wish.phase) * 3.2;
    ref.current.position.set(x, y, z);
    ref.current.rotation.y = t * 0.25;
    const s = hovered ? 1.25 : 1.0;
    ref.current.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
  });

  return (
    <group
      ref={ref}
      position={wish.origin}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        audioEngine.playChime(4);
        openWish(wish);
      }}
    >
      {/* Warm Paper Lantern Body */}
      <mesh>
        <cylinderGeometry args={[0.36, 0.26, 0.78, 10, 1, false]} />
        <meshStandardMaterial
          color={wish.color}
          emissive={wish.color}
          emissiveIntensity={1.38}
          toneMapped={false}
          roughness={0.6}
        />
      </mesh>
      {/* Brass Top & Bottom Rim */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.37, 0.37, 0.05, 10]} />
        <meshStandardMaterial color="#3c2b1e" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.05, 10]} />
        <meshStandardMaterial color="#3c2b1e" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function InteractiveWorldItems() {
  const discoveredIds = useValleyStore((s) => s.discoveredIds);
  const wishes = useValleyStore((s) => s.wishes);

  return (
    <group>
      {KEEPSAKES.map((k) => (
        <KeepsakeBeacon key={k.id} item={k} discovered={discoveredIds.includes(k.id)} />
      ))}
      {wishes.map((w) => (
        <FloatingWishLantern key={w.id} wish={w} />
      ))}
    </group>
  );
}
