export const skyDomeVertexShader = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const skyDomeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  varying vec3 vWorldDir;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
    col = mix(col, uTopColor, smoothstep(0.22, 0.82, h));

    // Subtle diagonal Milky Way band
    float band = exp(-pow(abs(dir.x * 0.55 + dir.y * 0.72 - dir.z * 0.35 - 0.12), 2.0) * 16.0);
    float dust = sin(dir.x * 24.0 + dir.z * 19.0) * 0.5 + 0.5;
    col += vec3(0.11, 0.18, 0.32) * band * (0.45 + 0.55 * dust) * smoothstep(0.05, 0.4, h);

    // Crisp multi-scale twinkling starfield
    vec3 grid1 = floor(dir * 260.0);
    float s1 = hash31(grid1);
    if (s1 > 0.994 && h > 0.04) {
      float twinkle = 0.65 + 0.35 * sin(uTime * (2.0 + fract(s1 * 97.0) * 4.0) + s1 * 40.0);
      float starBright = smoothstep(0.994, 0.9998, s1) * twinkle * smoothstep(0.04, 0.22, h);
      vec3 starTint = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.92, 0.78), fract(s1 * 31.7));
      col += starTint * starBright * 1.25;
    }

    vec3 grid2 = floor(dir * 130.0);
    float s2 = hash31(grid2 + 19.3);
    if (s2 > 0.9972 && h > 0.08) {
      float twinkle2 = 0.7 + 0.3 * sin(uTime * 1.8 + s2 * 80.0);
      col += vec3(0.92, 0.96, 1.0) * smoothstep(0.9972, 0.9999, s2) * twinkle2 * 1.5;
    }

    // Luminous Winter Moon & soft atmospheric halo
    vec3 moonDir = normalize(vec3(-0.34, 0.36, -0.87));
    float moonDot = max(dot(dir, moonDir), 0.0);
    float moonDisc = smoothstep(0.9986, 0.9992, moonDot);
    float moonHalo = pow(moonDot, 42.0) * 0.28 + pow(moonDot, 7.0) * 0.08;
    col += vec3(0.70, 0.84, 1.0) * moonHalo;
    col = mix(col, vec3(1.08, 1.05, 0.98), moonDisc);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const auroraVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 0.042 + uTime * 0.26) * 4.5 + cos(pos.x * 0.02 - uTime * 0.17) * 3.0;
    pos.z += wave;
    pos.y += sin(pos.x * 0.028 + uTime * 0.22) * 1.8;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const auroraFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uBass;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float x = vUv.x * 8.5;
    float n1 = noise(vec2(x + uTime * 0.14, vUv.y * 1.4 - uTime * 0.06));
    float n2 = noise(vec2(x * 2.6 - uTime * 0.22, vUv.y * 2.1));
    float curtain = smoothstep(0.24, 0.84, n1 * 0.62 + n2 * 0.48);

    float vFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
    float hFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);

    vec3 emerald = vec3(0.12, 0.90, 0.64);
    vec3 cyan = vec3(0.20, 0.68, 0.98);
    vec3 violet = vec3(0.56, 0.32, 0.92);

    vec3 col = mix(emerald, cyan, smoothstep(0.12, 0.52, vUv.y));
    col = mix(col, violet, smoothstep(0.48, 0.92, vUv.y));

    float alpha = curtain * vFade * hFade * (0.42 + uBass * 0.24) * uIntensity;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col * 0.95, clamp(alpha, 0.0, 0.72));
  }
`;

export const gpuSnowVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSize;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float fall = mod(p.y - uTime * (1.7 + aScale * 1.4) * uSpeed, 46.0);
    p.y = fall - 1.0;
    p.x += sin(uTime * 0.65 + aPhase) * (1.2 + aScale * 0.8) + uTime * 0.35 * uSpeed;
    p.x = mod(p.x + 85.0, 170.0) - 85.0;
    p.z += cos(uTime * 0.55 + aPhase * 1.3) * 0.9;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp((uSize * aScale * 165.0) / dist, 1.5, 8.5);
    vAlpha = smoothstep(115.0, 18.0, dist) * smoothstep(0.0, 3.0, p.y);
  }
`;

export const gpuSnowFragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(0.92, 0.96, 1.0, soft * vAlpha * uOpacity);
  }
`;

export const fireflyVertexShader = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  varying float vTwinkle;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.8 + aPhase) * 0.65;
    p.x += cos(uTime * 0.55 + aPhase * 1.3) * 0.55;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp(95.0 / dist, 2.0, 7.5);
    vTwinkle = 0.55 + 0.45 * sin(uTime * 2.2 + aPhase * 2.0);
  }
`;

export const fireflyFragmentShader = /* glsl */ `
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(1.0, 0.86, 0.58, glow * vTwinkle * 0.78);
  }
`;

export const fireVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float flicker = sin(uTime * 9.0 + pos.y * 5.0 + pos.x * 4.0) * 0.08 * uv.y;
    pos.x += flicker;
    pos.z += cos(uTime * 7.5 + pos.y * 4.0) * 0.06 * uv.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const fireFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uBoost;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float n = noise(vec2(uv.x * 5.0, uv.y * 4.5 - uTime * 3.8));
    float n2 = noise(vec2(uv.x * 9.0 + 3.0, uv.y * 8.0 - uTime * 5.6));
    float flame = (1.0 - uv.y) * (0.65 + 0.55 * n + 0.25 * n2);
    float edge = 1.0 - abs(uv.x - 0.5) * 2.0;
    float mask = smoothstep(0.18, 0.72, flame * pow(max(edge, 0.0), 0.75));
    if (mask < 0.02) discard;

    vec3 deepOrange = vec3(0.95, 0.32, 0.05);
    vec3 warmGold = vec3(1.18, 0.76, 0.24);
    vec3 core = vec3(1.35, 1.12, 0.65);

    vec3 col = mix(deepOrange, warmGold, smoothstep(0.15, 0.6, mask));
    col = mix(col, core, smoothstep(0.65, 0.95, mask)) * (1.0 + uBoost * 0.45);
    gl_FragColor = vec4(col, mask * 0.92);
  }
`;

export const icefallVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const icefallFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    float streak1 = sin(vUv.x * 28.0 + sin(vUv.y * 7.0) * 1.6) * 0.5 + 0.5;
    float streak2 = sin(vUv.x * 56.0 - vUv.y * 3.5) * 0.5 + 0.5;
    float shimmer = sin(vUv.y * 16.0 - uTime * 1.2 + vUv.x * 10.0) * 0.5 + 0.5;

    // Organic feathered mask on ALL 4 edges so it blends seamlessly into the cliff & plunge pool
    float raggedTop = 0.74 + sin(vUv.x * 19.0) * 0.08 + cos(vUv.x * 37.0) * 0.04;
    float topFade = smoothstep(raggedTop + 0.14, raggedTop - 0.12, vUv.y);
    float botFade = smoothstep(0.0, 0.18, vUv.y);
    float sideFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);

    vec3 deepIce = vec3(0.15, 0.44, 0.68);
    vec3 frostWhite = vec3(0.72, 0.89, 1.0);
    vec3 cyanGlow = vec3(0.28, 0.76, 0.96);

    vec3 col = mix(deepIce, frostWhite, streak1 * 0.58 + streak2 * 0.24);
    col += cyanGlow * shimmer * 0.18;

    float fresnel = pow(1.0 - abs(vNormal.z), 2.0);
    col += vec3(0.45, 0.82, 1.0) * fresnel * 0.3;

    float alpha = topFade * botFade * sideFade * (0.55 + streak1 * 0.35);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;
