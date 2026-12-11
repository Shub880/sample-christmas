// Custom GLSL Shaders for Solstice // Aetheria

export const auroraVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float wave = sin(p.x * 0.065 + uTime * 0.42) * 5.2 + cos(p.x * 0.14 - uTime * 0.26) * 2.4;
    p.z += wave * (1.0 + uBass * 0.75);
    p.y += sin(p.x * 0.05 + uTime * 0.24) * 2.1;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const auroraFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    float bands = sin(vUv.x * 24.0 + uTime * 0.55) * 0.5 + 0.5;
    float rays = sin(vUv.x * 58.0 - uTime * 0.95 + vUv.y * 5.0) * 0.5 + 0.5;
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
    float horizFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    vec3 col = mix(uColorA, uColorB, vUv.y * 0.78 + bands * 0.25);
    float alpha = vertFade * horizFade * (0.16 + bands * 0.22 + rays * 0.10) * (1.0 + uBass * 0.85);
    gl_FragColor = vec4(col * 1.45, alpha);
  }
`;

export const lightVineVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const lightVineFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAudio;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float pulse = sin(vUv.x * 26.0 - uTime * 2.4) * 0.5 + 0.5;
    float shimmer = pow(pulse, 2.5);
    vec3 col = uColor * (0.75 + shimmer * 1.6 + uAudio * 1.1);
    gl_FragColor = vec4(col, 0.92);
  }
`;

export const godRayVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const godRayFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.8);
    float vFade = smoothstep(0.0, 0.26, vUv.y) * smoothstep(1.0, 0.16, vUv.y);
    float shimmer = 0.85 + 0.15 * sin(uTime * 1.4 + vUv.y * 6.0);
    float alpha = fresnel * vFade * shimmer * (0.12 + uBass * 0.12);
    gl_FragColor = vec4(uColor * 1.3, alpha);
  }
`;

export const hearthFireVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float flicker = sin(uTime * 6.0 + p.y * 4.0) * 0.08 * vUv.y;
    p.x += flicker;
    p.z += cos(uTime * 5.2 + p.y * 3.5) * 0.08 * vUv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const hearthFireFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float core = 1.0 - smoothstep(0.0, 0.55, abs(vUv.x - 0.5) * 2.0);
    float flame = sin(vUv.y * 10.0 - uTime * 7.0) * 0.5 + 0.5;
    float heightFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    vec3 col = mix(vec3(1.0, 0.34, 0.06), vec3(1.0, 0.88, 0.45), vUv.y * 0.75 + core * 0.35);
    float alpha = core * heightFade * (0.65 + flame * 0.35);
    gl_FragColor = vec4(col * 1.8, alpha);
  }
`;
