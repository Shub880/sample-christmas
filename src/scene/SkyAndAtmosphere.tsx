import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  auroraFragmentShader,
  auroraVertexShader,
  fireflyFragmentShader,
  fireflyVertexShader,
  gpuSnowFragmentShader,
  gpuSnowVertexShader,
  skyDomeFragmentShader,
  skyDomeVertexShader
} from '../shaders/winterShaders';
import { MOOD_PRESETS } from '../data/valleyData';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

// Soft radial-faded frost mist sprite texture for atmospheric valley depth
function createMistTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
  grad.addColorStop(0, 'rgba(175, 212, 248, 0.24)');
  grad.addColorStop(0.45, 'rgba(130, 178, 232, 0.11)');
  grad.addColorStop(1, 'rgba(90, 140, 210, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function SkyAndAtmosphere() {
  const moodId = useValleyStore((s) => s.mood);
  const snowIntensity = useValleyStore((s) => s.snowIntensity);
  const auroraIntensity = useValleyStore((s) => s.auroraIntensity);
  const mood = MOOD_PRESETS[moodId];

  const { scene, camera } = useThree();
  const skyRef = useRef<THREE.Mesh>(null);
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const ambLightRef = useRef<THREE.AmbientLight>(null);
  const meteorsRef = useRef<THREE.Group>(null);
  const mistRef = useRef<THREE.Group>(null);

  const mistTex = useMemo(() => createMistTexture(), []);

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color(mood.skyTop) },
      uMidColor: { value: new THREE.Color(mood.skyMid) },
      uHorizonColor: { value: new THREE.Color(mood.skyHorizon) }
    }),
    []
  );

  const auroraUniforms1 = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uBass: { value: 0 }
    }),
    []
  );

  const auroraUniforms2 = useMemo(
    () => ({
      uTime: { value: 12.0 },
      uIntensity: { value: 0.72 },
      uBass: { value: 0 }
    }),
    []
  );

  const snowUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: 1.0 },
      uSize: { value: 1.2 },
      uOpacity: { value: 0.85 }
    }),
    []
  );

  const fireflyUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  // 5,000 GPU-driven snowflakes distributed over the expanded valley
  const { snowPositions, snowScales, snowPhases } = useMemo(() => {
    const count = 5000;
    const pos = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 180;
      pos[i * 3 + 1] = Math.random() * 48;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 180 - 10;
      scales[i] = 0.45 + Math.random() * 1.18;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { snowPositions: pos, snowScales: scales, snowPhases: phases };
  }, []);

  // 320 Soft circular golden firefly / frost motes
  const { motePos, motePhases } = useMemo(() => {
    const count = 320;
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 105;
      pos[i * 3 + 1] = 0.9 + Math.random() * 10.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 105 - 10;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { motePos: pos, motePhases: phases };
  }, []);

  // 14 Drifting low-altitude valley frost mist layers (over Mirror Lake, Village & Canyon)
  const mistLayers = useMemo(
    () => [
      { pos: [28, 1.4, 14] as [number, number, number], s: 26, phase: 0.2 },
      { pos: [38, 1.8, 18] as [number, number, number], s: 22, phase: 1.4 },
      { pos: [22, 1.6, 8] as [number, number, number], s: 20, phase: 2.5 },
      { pos: [-28, 2.2, -4] as [number, number, number], s: 24, phase: 0.9 },
      { pos: [-38, 2.6, -16] as [number, number, number], s: 28, phase: 3.1 },
      { pos: [-16, 2.4, -26] as [number, number, number], s: 26, phase: 4.2 },
      { pos: [34, 2.8, -22] as [number, number, number], s: 24, phase: 1.8 },
      { pos: [0, 1.5, 30] as [number, number, number], s: 22, phase: 5.0 },
      { pos: [-48, 8.5, -42] as [number, number, number], s: 36, phase: 2.2 },
      { pos: [-22, 9.0, -54] as [number, number, number], s: 34, phase: 3.8 }
    ],
    []
  );

  // 3 Staggered Winter Shooting Stars / Meteors
  const meteorSpecs = useMemo(
    () => [
      { period: 11.0, offset: 1.5, start: [-55, 76, -135] as [number, number, number], dir: [36, -14, 6] as [number, number, number] },
      { period: 15.5, offset: 6.2, start: [48, 82, -142] as [number, number, number], dir: [-32, -16, 8] as [number, number, number] },
      { period: 19.0, offset: 12.0, start: [-15, 86, -148] as [number, number, number], dir: [28, -12, 5] as [number, number, number] }
    ],
    []
  );

  const targetTop = useMemo(() => new THREE.Color(), []);
  const targetMid = useMemo(() => new THREE.Color(), []);
  const targetHor = useMemo(() => new THREE.Color(), []);
  const targetFog = useMemo(() => new THREE.Color(), []);
  const targetMoon = useMemo(() => new THREE.Color(), []);
  const targetAmb = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { bass } = audioEngine.getMetrics();
    const m = MOOD_PRESETS[useValleyStore.getState().mood];

    targetTop.set(m.skyTop);
    targetMid.set(m.skyMid);
    targetHor.set(m.skyHorizon);
    targetFog.set(m.fogColor);
    targetMoon.set(m.moonColor);
    targetAmb.set(m.ambientColor);

    skyUniforms.uTime.value = t;
    skyUniforms.uTopColor.value.lerp(targetTop, dt * 2.2);
    skyUniforms.uMidColor.value.lerp(targetMid, dt * 2.2);
    skyUniforms.uHorizonColor.value.lerp(targetHor, dt * 2.2);

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targetFog, dt * 2.2);
      scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, m.fogNear, dt * 2.2);
      scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, m.fogFar, dt * 2.2);
    }

    if (dirLightRef.current) {
      dirLightRef.current.color.lerp(targetMoon, dt * 2.2);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(dirLightRef.current.intensity, m.moonIntensity, dt * 2.2);
    }
    if (ambLightRef.current) {
      ambLightRef.current.color.lerp(targetAmb, dt * 2.2);
      ambLightRef.current.intensity = THREE.MathUtils.lerp(ambLightRef.current.intensity, m.ambientIntensity, dt * 2.2);
    }

    if (skyRef.current) {
      skyRef.current.position.copy(camera.position);
    }

    const aStrength = auroraIntensity * m.auroraMult;
    auroraUniforms1.uTime.value = t;
    auroraUniforms1.uIntensity.value = THREE.MathUtils.lerp(auroraUniforms1.uIntensity.value, aStrength, dt * 2.5);
    auroraUniforms1.uBass.value = bass;

    auroraUniforms2.uTime.value = t + 14.0;
    auroraUniforms2.uIntensity.value = THREE.MathUtils.lerp(auroraUniforms2.uIntensity.value, aStrength * 0.78, dt * 2.5);
    auroraUniforms2.uBass.value = bass;

    const sStrength = snowIntensity * m.snowMult;
    snowUniforms.uTime.value = t;
    snowUniforms.uSpeed.value = 0.55 + sStrength * 0.85;
    snowUniforms.uOpacity.value = Math.min(0.95, sStrength * 0.75);

    fireflyUniforms.uTime.value = t;

    // Animate winter shooting stars
    if (meteorsRef.current) {
      meteorsRef.current.children.forEach((child, i) => {
        const spec = meteorSpecs[i];
        const localT = (t + spec.offset) % spec.period;
        const activeDur = 1.15;
        if (localT < activeDur) {
          const p = localT / activeDur;
          child.visible = true;
          child.position.set(
            spec.start[0] + spec.dir[0] * p,
            spec.start[1] + spec.dir[1] * p,
            spec.start[2] + spec.dir[2] * p
          );
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          mat.opacity = Math.sin(p * Math.PI) * 0.92;
        } else {
          child.visible = false;
        }
      });
    }

    // Gently drift low valley frost mist layers
    if (mistRef.current) {
      mistRef.current.children.forEach((child, i) => {
        const ml = mistLayers[i];
        child.position.x = ml.pos[0] + Math.sin(t * 0.12 + ml.phase) * 3.8;
        child.position.z = ml.pos[2] + Math.cos(t * 0.1 + ml.phase) * 2.4;
      });
    }
  });

  return (
    <group>
      <fog attach="fog" args={[mood.fogColor, mood.fogNear, mood.fogFar]} />

      {/* Crisp moonlight casting soft shadows across the valley */}
      <directionalLight
        ref={dirLightRef}
        position={[-45, 58, -68]}
        intensity={mood.moonIntensity}
        color={mood.moonColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-75}
        shadow-camera-right={75}
        shadow-camera-top={75}
        shadow-camera-bottom={-75}
        shadow-camera-near={5}
        shadow-camera-far={220}
        shadow-bias={-0.0005}
      />

      {/* Rich sky-to-snow hemisphere fill */}
      <hemisphereLight args={['#82b2eb', '#1d2d45', 0.72]} />
      <ambientLight ref={ambLightRef} intensity={mood.ambientIntensity} color={mood.ambientColor} />

      {/* Infinite procedural starry sky + moon dome */}
      <mesh ref={skyRef} frustumCulled={false}>
        <sphereGeometry args={[280, 48, 32]} />
        <shaderMaterial
          vertexShader={skyDomeVertexShader}
          fragmentShader={skyDomeFragmentShader}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Dual sweeping Aurora Borealis curtains */}
      <mesh position={[0, 56, -112]} rotation={[0.08, 0.04, 0]}>
        <planeGeometry args={[250, 46, 72, 16]} />
        <shaderMaterial
          vertexShader={auroraVertexShader}
          fragmentShader={auroraFragmentShader}
          uniforms={auroraUniforms1}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[28, 64, -128]} rotation={[0.1, -0.22, 0]}>
        <planeGeometry args={[210, 38, 64, 12]} />
        <shaderMaterial
          vertexShader={auroraVertexShader}
          fragmentShader={auroraFragmentShader}
          uniforms={auroraUniforms2}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Animated Winter Shooting Stars */}
      <group ref={meteorsRef}>
        {meteorSpecs.map((spec, i) => {
          const rotZ = Math.atan2(spec.dir[1], spec.dir[0]);
          return (
            <mesh key={i} rotation={[0, 0, rotZ]} visible={false}>
              <planeGeometry args={[8.5, 0.24]} />
              <meshBasicMaterial
                color="#fff2cf"
                transparent
                opacity={0.9}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}
      </group>

      {/* Subtle Angled Volumetric Moonlight Shafts over Belfry & Evergreen Square */}
      <mesh position={[-6, 18, 22]} rotation={[0.18, 0, -0.26]}>
        <coneGeometry args={[12, 38, 16, 1, true]} />
        <meshBasicMaterial
          color="#a8d4ff"
          transparent
          opacity={0.032}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[4, 19, -4]} rotation={[0.14, 0, -0.22]}>
        <coneGeometry args={[14, 42, 16, 1, true]} />
        <meshBasicMaterial
          color="#ffdca0"
          transparent
          opacity={0.028}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Drifting Low-Altitude Valley Frost Mist Layers for Cinematic Depth */}
      <group ref={mistRef}>
        {mistLayers.map((ml, i) => (
          <mesh key={i} position={ml.pos} rotation={[-Math.PI / 2, 0, ml.phase]}>
            <planeGeometry args={[ml.s, ml.s]} />
            <meshBasicMaterial
              map={mistTex}
              transparent
              opacity={0.55}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* GPU-driven Snowfall */}
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[snowPositions, 3]} />
          <bufferAttribute attach="attributes-aScale" args={[snowScales, 1]} />
          <bufferAttribute attach="attributes-aPhase" args={[snowPhases, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={gpuSnowVertexShader}
          fragmentShader={gpuSnowFragmentShader}
          uniforms={snowUniforms}
          transparent
          depthWrite={false}
        />
      </points>

      {/* Soft Circular Warm Golden Firefly Orbs */}
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[motePos, 3]} />
          <bufferAttribute attach="attributes-aPhase" args={[motePhases, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={fireflyVertexShader}
          fragmentShader={fireflyFragmentShader}
          uniforms={fireflyUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
