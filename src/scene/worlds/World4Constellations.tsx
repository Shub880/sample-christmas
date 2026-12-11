import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { CONSTELLATIONS } from '../../data/sanctuaryContent';
import { useSanctuaryStore } from '../../store/useSanctuaryStore';
import { audioEngine } from '../../audio/AudioEngine';
import { auroraFragmentShader, auroraVertexShader } from '../../shaders/winterShaders';

export function World4Constellations() {
  const completeConstellation = useSanctuaryStore((s) => s.completeConstellation);
  const meteorTriggerCount = useSanctuaryStore((s) => s.meteorTriggerCount);

  const [litStars, setLitStars] = useState<Record<string, boolean>>({});
  const auroraMat1 = useRef<THREE.ShaderMaterial>(null);
  const auroraMat2 = useRef<THREE.ShaderMaterial>(null);
  const astroRef = useRef<THREE.Group>(null);
  const meteorGroupRef = useRef<THREE.Group>(null);
  const lastMeteorBurst = useRef(0);

  const meteors = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        start: new THREE.Vector3(-28 + i * 6, 26 + (i % 3) * 4, -206 - (i % 4) * 5),
        speed: 18 + (i % 4) * 5,
        offset: i * 0.7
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
    if (astroRef.current) {
      astroRef.current.children[0].rotation.y = t * 0.7;
      astroRef.current.children[1].rotation.x = t * 0.45;
      astroRef.current.children[2].rotation.y = -t * 0.36;
      astroRef.current.children[3].rotation.z = t * 0.28;
    }

    if (meteorTriggerCount !== lastMeteorBurst.current) {
      lastMeteorBurst.current = meteorTriggerCount;
    }

    if (meteorGroupRef.current) {
      meteorGroupRef.current.children.forEach((mesh, idx) => {
        const m = meteors[idx];
        const phase = ((t * 0.55 + m.offset) % 3.2) / 3.2;
        mesh.position.set(m.start.x + phase * 36, m.start.y - phase * 14, m.start.z);
        mesh.visible = phase < 0.45;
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
      <mesh position={[0, 27, -214]} rotation={[0.12, 0, 0]}>
        <planeGeometry args={[128, 30, 72, 18]} />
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
      <mesh position={[0, 31, -204]} rotation={[0.1, 0, 0]}>
        <planeGeometry args={[104, 24, 64, 16]} />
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

      {/* Celestial Rotating Golden Astrolabe Armillary Sphere */}
      <group ref={astroRef} position={[0, 16.8, -196]}>
        <mesh>
          <octahedronGeometry args={[0.95, 0]} />
          <meshStandardMaterial color="#fff3cc" emissive="#ffbe44" emissiveIntensity={2.8} toneMapped={false} />
        </mesh>
        {[2.1, 2.9, 3.7].map((r, i) => (
          <mesh key={i} rotation={[i * 0.7, i * 1.1, 0]}>
            <torusGeometry args={[r, 0.05, 16, 96]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#f5b44c"
              emissiveIntensity={1.6}
              metalness={0.85}
              roughness={0.18}
              toneMapped={false}
            />
          </mesh>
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
                scale={isLit ? 1.55 : 1}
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
                <octahedronGeometry args={[0.34, 0]} />
                <meshStandardMaterial
                  color={isLit ? '#fff5cc' : '#8ceaff'}
                  emissive={isLit ? '#ffca59' : '#40d0ff'}
                  emissiveIntensity={isLit ? 3.2 : 1.7}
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
                lineWidth={bothLit ? 2.2 : 0.8}
                transparent
                opacity={bothLit ? 0.95 : 0.25}
              />
            );
          })}
        </group>
      ))}

      {/* Streaking Shooting Stars */}
      <group ref={meteorGroupRef}>
        {meteors.map((_, idx) => (
          <mesh key={idx} rotation={[0, 0, -0.36]}>
            <boxGeometry args={[2.8, 0.06, 0.06]} />
            <meshBasicMaterial color="#fff4cc" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
