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

export function SkyAndAtmosphere() {
  const moodId = useValleyStore((s) => s.mood);
  const snowIntensity = useValleyStore((s) => s.snowIntensity);
  const auroraIntensity = useValleyStore((s) => s.auroraIntensity);
  const mood = MOOD_PRESETS[moodId];

  const { scene, camera } = useThree();
  const skyRef = useRef<THREE.Mesh>(null);
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const ambLightRef = useRef<THREE.AmbientLight>(null);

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

  // 4,500 GPU-driven snowflakes distributed over the whole valley
  const { snowPositions, snowScales, snowPhases } = useMemo(() => {
    const count = 4500;
    const pos = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 170;
      pos[i * 3 + 1] = Math.random() * 46;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 170 - 10;
      scales[i] = 0.45 + Math.random() * 1.15;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { snowPositions: pos, snowScales: scales, snowPhases: phases };
  }, []);

  // 260 Soft circular golden firefly / frost motes
  const { motePos, motePhases } = useMemo(() => {
    const count = 260;
    const pos = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 95;
      pos[i * 3 + 1] = 1.0 + Math.random() * 9.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 95 - 10;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { motePos: pos, motePhases: phases };
  }, []);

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
    auroraUniforms2.uIntensity.value = THREE.MathUtils.lerp(auroraUniforms2.uIntensity.value, aStrength * 0.72, dt * 2.5);
    auroraUniforms2.uBass.value = bass;

    const sStrength = snowIntensity * m.snowMult;
    snowUniforms.uTime.value = t;
    snowUniforms.uSpeed.value = 0.55 + sStrength * 0.85;
    snowUniforms.uOpacity.value = Math.min(0.95, sStrength * 0.75);

    fireflyUniforms.uTime.value = t;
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

      {/* Rich sky-to-snow hemisphere fill so pine trees show deep emerald tone instead of flat black */}
      <hemisphereLight args={['#7ba8e0', '#1d2d45', 0.68]} />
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
        <planeGeometry args={[240, 44, 72, 16]} />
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
        <planeGeometry args={[200, 36, 64, 12]} />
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
