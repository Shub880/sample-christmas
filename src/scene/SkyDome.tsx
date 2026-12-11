import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { skyDomeFragmentShader, skyDomeVertexShader } from '../shaders/winterShaders';

export function SkyDome() {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
    }
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh ref={meshRef} renderOrder={-10}>
      <sphereGeometry args={[210, 48, 32]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={skyDomeVertexShader}
        fragmentShader={skyDomeFragmentShader}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={{
          uTime: { value: 0 },
          uZenithColor: { value: new THREE.Color('#020612') },
          uHorizonColor: { value: new THREE.Color('#0b1a34') }
        }}
      />
    </mesh>
  );
}
