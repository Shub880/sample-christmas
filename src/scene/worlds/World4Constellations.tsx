import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { CONSTELLATIONS } from '../../data/sanctuaryContent';
import { useSanctuaryStore } from '../../store/useSanctuaryStore';
import { audioEngine } from '../../audio/AudioEngine';
import { auroraFragmentShader, auroraVertexShader } from '../../shaders/winterShaders';

const NEBULA_COUNT = 3200;

export function World4Constellations() {
  const completeConstellation = useSanctuaryStore((s) => s.completeConstellation);

  const [litStars, setLitStars] = useState<Record<string, boolean>>({});
  const auroraMat1 = useRef<THREE.ShaderMaterial>(null);
  const auroraMat2 = useRef<THREE.ShaderMaterial>(null);
  const astroRef = useRef<THREE.Group>(null);
  const nebulaRef = useRef<THREE.Points>(null);
  const meteorGroupRef = useRef<THREE.Group>(null);

  // 3,200-Particle Volumetric Swirling Nebula Ring
  const { nebPos, nebCol } = useMemo(() => {
    const pos = new Float32Array(NEBULA_COUNT * 3);
    const col = new Float32Array(NEBULA_COUNT * 3);
    const c1 = new THREE.Color('#2ce8cc');
    const c2 = new THREE.Color('#5a8eff');
    const c3 = new THREE.Color('#ffd88a');

    for (let i = 0; i < NEBULA_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 7.5 + Math.random() * 14.5;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      pos[i * 3 + 2] = Math.sin(a) * r;

      const pick = i % 5 === 0 ? c3 : i % 2 === 0 ? c1 : c2;
      col[i * 3] = pick.r;
      col[i * 3 + 1] = pick.g;
      col[i * 3 + 2] = pick.b;
    }
    return { nebPos: pos, nebCol: col };
  }, []);

  const meteors = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        start: new THREE.Vector3(-34 + i * 3.1, 25 + (i % 5) * 3.2, -206 - (i % 4) * 5),
        offset: i * 0.42
      })),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { bass } = audioEngine.getMetrics();

    if (auroraMat1.current) {
      auroraMat1.current.uniforms.uTime.value = t;
      auroraMat1.current.uniforms.uBass.value = bass;
    }
    if (auroraMat2.current) {
      auroraMat2.current.uniforms.uTime.value = t + 2.2;
      auroraMat2.current.uniforms.uBass.value = bass;
    }
    if (nebulaRef.current) {
      nebulaRef.current.rotation.y += delta * 0.06;
    }
    if (astroRef.current) {
      astroRef.current.children[0].rotation.y = t * 0.7;
      astroRef.current.children[1].rotation.x = t * 0.48;
      astroRef.current.children[2].rotation.y = -t * 0.36;
      astroRef.current.children[3].rotation.z = t * 0.28;
      astroRef.current.children[4].rotation.x = -t * 0.22;
      astroRef.current.children[5].rotation.y = t * 0.18;
    }
    if (meteorGroupRef.current) {
      meteorGroupRef.current.children.forEach((mesh, idx) => {
        const m = meteors[idx];
        const phase = ((t * 0.58 + m.offset) % 3.0) / 3.0;
        mesh.position.set(m.start.x + phase * 40, m.start.y - phase * 16, m.start.z);
        mesh.visible = phase < 0.42;
      });
    }
  });

  const handleStarClick = (constId: string, starIdx: number) => {
    const key = `${constId}:${starIdx}`;
    audioEngine.playChime(1.25 + starIdx * 0.08);
    setLitStars((prev) => {
      const next = { ...prev, [key]: true };
      const def = CONSTELLATIONS.find((c) => c.id === constId);
      if (def) {
        const allLit = def.stars.every((_, idx) => next[`${constId}:${idx}`]);
        if (allLit) {
          audioEngine.playConstellationChord();
          completeConstellation(def.id, def.name, def.lore);
        }
      }
      return next;
    });
  };

  return (
    <group>
      {/* Dual Audio-Reactive GLSL Northern Lights Aurora Curtains */}
      <mesh position={[0, 27, -216]} rotation={[0.12, 0, 0]}>
        <planeGeometry args={[136, 32, 72, 18]} />
        <shaderMaterial
          ref={auroraMat1}
          vertexShader={auroraVertexShader}
          fragmentShader={auroraFragmentShader}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          uniforms={{
            uTime: { value: 0 },
            uBass: { value: 0 },
            uColorA: { value: new THREE.Color('#1ce3be') },
            uColorB: { value: new THREE.Color('#5a8dff') }
          }}
        />
      </mesh>
      <mesh position={[0, 32, -206]} rotation={[0.1, 0, 0]}>
        <planeGeometry args={[112, 26, 64, 16]} />
        <shaderMaterial
          ref={auroraMat2}
          vertexShader={auroraVertexShader}
          fragmentShader={auroraFragmentShader}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
          uniforms={{
            uTime: { value: 0 },
            uBass: { value: 0 },
            uColorA: { value: new THREE.Color('#f7c666') },
            uColorB: { value: new THREE.Color('#3ad8eb') }
          }}
        />
      </mesh>

      {/* 3,200-Particle Swirling Cosmic Nebula Ring */}
      <points ref={nebulaRef} position={[0, 17, -196]} rotation={[0.28, 0, 0.14]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nebPos, 3]} />
          <bufferAttribute attach="attributes-color" args={[nebCol, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.28}
          vertexColors
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>

      {/* Grand 5-Ring Celestial Clockwork Orrery */}
      <group ref={astroRef} position={[0, 16.8, -196]}>
        <mesh>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial color="#fff3cc" emissive="#ffbe44" emissiveIntensity={3.2} toneMapped={false} />
        </mesh>
        {[2.1, 2.9, 3.8, 4.8, 5.9].map((r, i) => (
          <group key={i} rotation={[i * 0.65, i * 1.1, 0]}>
            <mesh>
              <torusGeometry args={[r, 0.055, 16, 108]} />
              <meshStandardMaterial
                color="#ffe5a3"
                emissive="#f5b44c"
                emissiveIntensity={1.85}
                metalness={0.88}
                roughness={0.16}
                toneMapped={false}
              />
            </mesh>
            {/* Orbiting Crystalline Moon */}
            <mesh position={[r, 0, 0]}>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color="#9ceeff" emissive="#4ee2ff" emissiveIntensity={2.6} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3 Interactive 3D Winter Constellations */}
      {CONSTELLATIONS.map((c) => (
        <group key={c.id}>
          {c.stars.map((pos, idx) => {
            const isLit = Boolean(litStars[`${c.id}:${idx}`]);
            return (
              <mesh
                key={idx}
                position={pos}
                scale={isLit ? 1.6 : 1}
                onPointerOver={() => {
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStarClick(c.id, idx);
                }}
              >
                <octahedronGeometry args={[0.38, 0]} />
                <meshStandardMaterial
                  color={isLit ? '#fff5cc' : '#8ceaff'}
                  emissive={isLit ? '#ffca59' : '#40d0ff'}
                  emissiveIntensity={isLit ? 3.5 : 1.9}
                  toneMapped={false}
                />
              </mesh>
            );
          })}

          {c.edges.map(([a, b], idx) => {
            const bothLit = Boolean(litStars[`${c.id}:${a}`] && litStars[`${c.id}:${b}`]);
            return (
              <Line
                key={idx}
                points={[c.stars[a], c.stars[b]]}
                color={bothLit ? '#ffe599' : '#5898c8'}
                lineWidth={bothLit ? 2.4 : 0.9}
                transparent
                opacity={bothLit ? 0.96 : 0.28}
              />
            );
          })}
        </group>
      ))}

      {/* 24-Meteor Golden Shower */}
      <group ref={meteorGroupRef}>
        {meteors.map((_, idx) => (
          <mesh key={idx} rotation={[0, 0, -0.38]}>
            <boxGeometry args={[3.2, 0.065, 0.065]} />
            <meshBasicMaterial color="#fff4cc" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
