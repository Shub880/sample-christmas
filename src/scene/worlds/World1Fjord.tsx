import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshReflectorMaterial, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { audioEngine } from '../../audio/AudioEngine';
import {
  portalVortexFragmentShader,
  portalVortexVertexShader,
  snowTerrainFragmentShader,
  snowTerrainVertexShader
} from '../../shaders/winterShaders';

export function World1Fjord() {
  const portalRef = useRef<THREE.Group>(null);
  const shardsRef = useRef<THREE.Group>(null);
  const vortexMat = useRef<THREE.ShaderMaterial>(null);
  const terrainMat = useRef<THREE.ShaderMaterial>(null);

  // Procedural FBM Mountain Canyon Geometry (NO CONES!)
  const canyonGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(96, 86, 90, 90);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const absX = Math.abs(x);
      // Carve a wide glacial mirror-lake valley down the center (|x| < 9)
      const canyonMask = THREE.MathUtils.smoothstep(absX, 8.5, 24.0);
      const ridge1 = Math.sin(x * 0.14 + z * 0.09) * 5.2;
      const ridge2 = Math.cos(x * 0.27 - z * 0.22) * 2.8;
      const ridge3 = Math.sin(x * 0.55 + z * 0.48) * 1.1;
      const h = canyonMask * (8.5 + ridge1 + ridge2 + ridge3 + (absX - 8.5) * 0.32);
      pos.setY(i, Math.max(-0.4, h));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 18 Floating Levitating Crystal Shards orbiting the Portal
  const shards = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const r = 5.4 + (i % 3) * 1.1;
        return {
          pos: [Math.cos(angle) * r, Math.sin(angle) * r, (i % 5 - 2) * 0.7] as [number, number, number],
          scale: [0.18 + (i % 3) * 0.08, 0.55 + (i % 4) * 0.25, 0.18] as [number, number, number],
          rot: [i * 0.5, i * 0.8, angle] as [number, number, number]
        };
      }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const { bass } = audioEngine.getMetrics();
    if (vortexMat.current) {
      vortexMat.current.uniforms.uTime.value = t;
      vortexMat.current.uniforms.uAudio.value = bass;
    }
    if (terrainMat.current) {
      terrainMat.current.uniforms.uTime.value = t;
    }
    if (portalRef.current) {
      portalRef.current.rotation.z = Math.sin(t * 0.45) * 0.08;
    }
    if (shardsRef.current) {
      shardsRef.current.rotation.z -= delta * 0.18;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Procedural Sculpted Snow Mountain Canyon with Diamond Snow-Glint Shader */}
      <mesh geometry={canyonGeo} position={[0, -0.08, -10]}>
        <shaderMaterial
          ref={terrainMat}
          vertexShader={snowTerrainVertexShader}
          fragmentShader={snowTerrainFragmentShader}
          uniforms={{ uTime: { value: 0 } }}
        />
      </mesh>

      {/* True Planar Reflective Frozen Mirror Lake */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -10]}>
        <planeGeometry args={[28, 76]} />
        <MeshReflectorMaterial
          blur={[280, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={36}
          roughness={0.12}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#061226"
          metalness={0.58}
          mirror={0.72}
        />
      </mesh>

      {/* Luminous Runway Ice Rings leading into the Portal */}
      {[-2, -9, -16].map((z, idx) => (
        <mesh key={idx} position={[0, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.4 - idx * 0.3, 3.55 - idx * 0.3, 64]} />
          <meshBasicMaterial color={idx === 1 ? '#ffe099' : '#6ef0ff'} transparent opacity={0.45} toneMapped={false} />
        </mesh>
      ))}

      {/* Double-Ringed Refractive Liquid Glass Solstice Portal + Swirling GLSL Warp Membrane */}
      <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.3}>
        <group ref={portalRef} position={[0, 4.6, -22]}>
          {/* Outer Refractive Liquid Glass Torus */}
          <mesh>
            <torusGeometry args={[4.6, 0.56, 36, 108]} />
            <MeshTransmissionMaterial
              backside
              samples={6}
              thickness={1.6}
              chromaticAberration={0.12}
              anisotropy={0.35}
              distortion={0.22}
              distortionScale={0.28}
              temporalDistortion={0.12}
              ior={1.48}
              color="#ccf2ff"
            />
          </mesh>

          {/* Inner Champagne Gold Filigree Halo */}
          <mesh>
            <torusGeometry args={[4.02, 0.055, 16, 108]} />
            <meshStandardMaterial color="#ffe5a3" emissive="#ffbe55" emissiveIntensity={2.6} toneMapped={false} />
          </mesh>

          {/* Swirling Starlight Warp-Vortex Membrane you fly straight through */}
          <mesh>
            <circleGeometry args={[3.95, 72]} />
            <shaderMaterial
              ref={vortexMat}
              vertexShader={portalVortexVertexShader}
              fragmentShader={portalVortexFragmentShader}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
              uniforms={{
                uTime: { value: 0 },
                uAudio: { value: 0 }
              }}
            />
          </mesh>

          {/* 18 Orbiting Levitating Glacial Crystal Shards */}
          <group ref={shardsRef}>
            {shards.map((s, idx) => (
              <mesh key={idx} position={s.pos} scale={s.scale} rotation={s.rot}>
                <octahedronGeometry args={[1, 0]} />
                <meshPhysicalMaterial
                  color="#b2f0ff"
                  emissive="#36c2f0"
                  emissiveIntensity={1.1}
                  roughness={0.08}
                  clearcoat={1}
                  transparent
                  opacity={0.82}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>

          <pointLight color="#7be8ff" intensity={24} distance={32} />
          <pointLight color="#ffd68a" intensity={16} distance={24} position={[0, 1.5, 1]} />
        </group>
      </Float>
    </group>
  );
}
