// Custom Cinema GLSL Shaders for Solstice // Aetheria v2

// 1. Full-Dome Procedural Night Sky with Milky Way Galaxy Band & Twilight Horizon
export const skyDomeVertexShader = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const skyDomeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  void main() {
    vec3 d = normalize(vWorldDir);
    float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uZenithColor, pow(h, 0.65));

    // Tilted Milky Way galaxy ribbon
    float band = exp(-pow((d.y * 0.68 - d.x * 0.55 - 0.08) * 3.4, 2.0));
    float neb = noise(d * 5.5 + vec3(0.0, uTime * 0.015, 0.0)) * 0.6 + noise(d * 11.0) * 0.4;
    vec3 milky = mix(vec3(0.10, 0.24, 0.44), vec3(0.32, 0.52, 0.72), neb);
    col += milky * band * neb * 0.48 * smoothstep(-0.05, 0.25, d.y);

    // Subtle warm horizon glow
    float horizonGlow = exp(-abs(d.y) * 9.0);
    col += vec3(0.08, 0.18, 0.30) * horizonGlow * 0.55;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// 2. Swirling Liquid-Starlight Portal Vortex Membrane (World 1)
export const portalVortexVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const portalVortexFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAudio;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float a = atan(p.y, p.x);

    float swirl = sin(a * 5.0 - uTime * 1.8 + r * 9.0) * 0.5 + 0.5;
    float rings = sin(r * 16.0 - uTime * 2.4) * 0.5 + 0.5;
    float rim = smoothstep(1.0, 0.68, r) * smoothstep(0.12, 0.92, r);
    float core = exp(-r * 3.2);

    vec3 col = mix(vec3(0.18, 0.76, 0.98), vec3(1.0, 0.84, 0.52), swirl * 0.6 + core);
    float alpha = (rim * (0.28 + swirl * 0.32 + rings * 0.16) + core * 0.42) * (1.0 + uAudio * 0.5);
    alpha *= smoothstep(1.0, 0.88, r);
    gl_FragColor = vec4(col * 1.45, alpha);
  }
`;

// 3. 16,000-Particle Aetheric Sculpted Christmas Tree Shader (World 2 - ZERO CONES!)
export const particleTreeVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  uniform float uTreble;
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vec3 p = position;

    // Gentle organic spiral breathing + audio expansion
    float angle = uTime * 0.16 + p.y * 0.05;
    float c = cos(angle);
    float s = sin(angle);
    p.xz = mat2(c, -s, s, c) * p.xz;

    float wave = sin(uTime * 1.6 + aPhase + p.y * 0.7) * 0.08;
    p.xz *= (1.0 + uBass * 0.09 + wave * 0.25);
    p.y += cos(uTime * 1.2 + aPhase) * 0.05;

    vTwinkle = 0.55 + 0.45 * sin(uTime * 3.2 + aPhase * 6.28) + uTreble * 0.65;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = aScale * (210.0 / -mvPos.z) * (0.85 + vTwinkle * 0.35);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const particleTreeFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor * (1.1 + vTwinkle * 0.9), glow * 0.92);
  }
`;

// 4. Sparkling Glacial Snow Terrain Shader (World 1 Fjord Canyon)
export const snowTerrainVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const snowTerrainFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(-0.5, 0.85, 0.35));
    vec3 V = normalize(cameraPosition - vWorldPos);

    float diff = max(dot(N, L), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Snow on upper slopes, dark obsidian glacier rock on steep cliffs
    float snowMask = smoothstep(0.45, 0.82, N.y);
    vec3 rockCol = vec3(0.03, 0.07, 0.14);
    vec3 snowCol = vec3(0.16, 0.28, 0.44);
    vec3 col = mix(rockCol, snowCol, snowMask) * (0.45 + diff * 0.85);

    // Moonlight glacial rim
    col += vec3(0.32, 0.72, 0.96) * fresnel * 0.55;

    // Micro-facet diamond snow sparkles
    vec2 cell = floor(vWorldPos.xz * 3.8);
    float sp = hash21(cell);
    float glint = smoothstep(0.975, 1.0, sp) * (0.5 + 0.5 * sin(uTime * 4.0 + sp * 40.0));
    col += vec3(0.85, 0.96, 1.0) * glint * snowMask * 1.8;

    gl_FragColor = vec4(col, 1.0);
  }
`;

// 5. Dual Audio-Reactive Northern Lights Aurora Curtains
export const auroraVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float wave = sin(p.x * 0.065 + uTime * 0.42) * 5.6 + cos(p.x * 0.14 - uTime * 0.26) * 2.5;
    p.z += wave * (1.0 + uBass * 0.85);
    p.y += sin(p.x * 0.05 + uTime * 0.24) * 2.2;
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
    float bands = sin(vUv.x * 26.0 + uTime * 0.55) * 0.5 + 0.5;
    float rays = sin(vUv.x * 62.0 - uTime * 0.95 + vUv.y * 5.0) * 0.5 + 0.5;
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
    float horizFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    vec3 col = mix(uColorA, uColorB, vUv.y * 0.78 + bands * 0.25);
    float alpha = vertFade * horizFade * (0.18 + bands * 0.24 + rays * 0.12) * (1.0 + uBass * 0.95);
    gl_FragColor = vec4(col * 1.55, alpha);
  }
`;

// 6. Flowing Bioluminescent Silk Light-Vines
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
    float pulse = sin(vUv.x * 28.0 - uTime * 2.6) * 0.5 + 0.5;
    float shimmer = pow(pulse, 2.4);
    vec3 col = uColor * (0.8 + shimmer * 1.8 + uAudio * 1.2);
    gl_FragColor = vec4(col, 0.95);
  }
`;

// 7. Volumetric Cathedral God-Ray Pillar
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
    float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.7);
    float vFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    float shimmer = 0.85 + 0.15 * sin(uTime * 1.5 + vUv.y * 6.0);
    float alpha = fresnel * vFade * shimmer * (0.14 + uBass * 0.14);
    gl_FragColor = vec4(uColor * 1.4, alpha);
  }
`;

// 8. Volumetric Hearth Fire Braziers & Pavilion Fireplace
export const hearthFireVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float flicker = sin(uTime * 6.5 + p.y * 4.5) * 0.09 * vUv.y;
    p.x += flicker;
    p.z += cos(uTime * 5.4 + p.y * 3.8) * 0.09 * vUv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const hearthFireFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float core = 1.0 - smoothstep(0.0, 0.56, abs(vUv.x - 0.5) * 2.0);
    float flame = sin(vUv.y * 11.0 - uTime * 7.5) * 0.5 + 0.5;
    float heightFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
    vec3 col = mix(vec3(1.0, 0.34, 0.06), vec3(1.0, 0.90, 0.48), vUv.y * 0.78 + core * 0.35);
    float alpha = core * heightFade * (0.68 + flame * 0.32);
    gl_FragColor = vec4(col * 1.9, alpha);
  }
`;
