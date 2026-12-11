// Continuous procedural heightmap for Wintervale Valley.
// Every building, tree, lamp, pier, and keepsake queries getTerrainHeight(x, z)
// so nothing ever floats or clips awkwardly.

function hash2(x: number, z: number): number {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * (valueNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.03;
    amp *= 0.48;
  }
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const LAKE_CENTER = { x: 28, z: 12 };
export const LAKE_WATER_Y = -0.35;

export function getTerrainHeight(x: number, z: number): number {
  // Base gentle snow undulation across the valley floor
  let h = fbm2(x * 0.022, z * 0.022, 4) * 2.2 + 0.6;

  // 1. Central Village Square around (0, 0): crisp flat cobblestone plaza
  const dPlaza = Math.hypot(x, z);
  const plazaMask = 1 - smoothstep(11, 20, dPlaza);
  h = h * (1 - plazaMask) + 0.0 * plazaMask;

  // 2. Nordic Cabins Village shelf around (-28, -4)
  const dVillage = Math.hypot((x + 28) / 1.15, (z + 4) / 1.1);
  const villageMask = 1 - smoothstep(13, 24, dVillage);
  h = h * (1 - villageMask) + 1.15 * villageMask;

  // 3. Frozen Mirror Lake basin around (28, 12)
  const dLake = Math.hypot((x - 28) / 19, (z - 12) / 14.5);
  const lakeMask = 1 - smoothstep(0.55, 1.18, dLake);
  h = h * (1 - lakeMask) + -1.85 * lakeMask;

  // 4. Frozen Creek connecting waterfall (34, -22) to lake (28, 4)
  if (z > -26 && z < 4) {
    const creekX = 31 + Math.sin(z * 0.14) * 2.6;
    const dCreek = Math.abs(x - creekX);
    const creekMask = (1 - smoothstep(2.2, 6.2, dCreek)) * smoothstep(-26, -20, z) * (1 - smoothstep(-2, 4, z));
    h = h * (1 - creekMask) + -0.95 * creekMask;
  }

  // 5. Frozen Waterfall Cliff behind (40, -34)
  const dCliff = Math.hypot((x - 42) / 1.1, (z + 35) / 0.85);
  const cliffRaise = (1 - smoothstep(7, 22, dCliff)) * (19 + fbm2(x * 0.12, z * 0.12, 3) * 4.5);
  h += cliffRaise;

  // Flat snowy creek alcove right in front of the waterfall
  const dGrotto = Math.hypot(x - 32, z + 23);
  const grottoMask = 1 - smoothstep(4, 10, dGrotto);
  h = h * (1 - grottoMask) + -0.2 * grottoMask;

  // 6. Whispering Pine Forest & Wishing Shrine clearing around (-32, -38)
  const dShrine = Math.hypot(x + 32, z + 38);
  const shrineMask = 1 - smoothstep(8, 18, dShrine);
  h = h * (1 - shrineMask) + 2.8 * shrineMask;

  // 7. Hilltop Starlight Observatory plateau around (0, -56)
  const dObs = Math.hypot((x - 0) / 1.15, (z + 56) / 1.0);
  const obsHill = (1 - smoothstep(10, 30, dObs)) * 10.8;
  h += obsHill;
  const obsFlat = 1 - smoothstep(7.5, 13, dObs);
  h = h * (1 - obsFlat) + 11.4 * obsFlat;

  // 8. 360-degree Alpine Mountain Ring enclosing the entire valley (r = 66..135)
  const dist = Math.hypot(x, z);
  if (dist > 62) {
    const ring = smoothstep(62, 118, dist);
    const ridgeNoise = Math.abs(fbm2(x * 0.035 + 4.1, z * 0.035 - 2.7, 4));
    const angularPeaks = 0.65 + 0.35 * Math.sin(Math.atan2(z, x) * 7.0 + 1.2);
    const mountainH = ring * (26 + ridgeNoise * 38) * angularPeaks;
    h += mountainH;
  }

  return h;
}

export function isWaterOrLake(x: number, z: number): boolean {
  const dLake = Math.hypot((x - 28) / 18.5, (z - 12) / 14.0);
  return dLake < 0.98;
}

export function isClearedForStructure(x: number, z: number): boolean {
  // Keep paths, plaza, village, lake, observatory, and shrine clear of random pine trees
  if (Math.hypot(x, z) < 20) return true; // Plaza
  if (Math.hypot((x + 28) / 1.2, (z + 4) / 1.15) < 20) return true; // Village
  if (Math.hypot((x - 28) / 22, (z - 12) / 17.5) < 1.08) return true; // Lake & shore
  if (Math.hypot(x - 35, z + 27) < 15) return true; // Waterfall & bridge
  if (Math.hypot(x + 32, z + 38) < 11) return true; // Wishing shrine clearing
  if (Math.hypot(x, z + 56) < 16) return true; // Observatory summit
  // Keep connecting paths open
  if (Math.abs(z + 2) < 4.5 && x > -24 && x < 0) return true; // Plaza -> Village path
  if (Math.abs(x) < 4.5 && z < -12 && z > -46) return true; // Plaza -> Observatory path
  // Keep camera landmark viewpoints completely clear of foreground pine trees
  const camSpots: [number, number][] = [
    [0, 25], [-12, 11], [10, 26], [17, -13], [-18, -24], [14, -41]
  ];
  for (const [cx, cz] of camSpots) {
    if (Math.hypot(x - cx, z - cz) < 8.5) return true;
  }
  return false;
}
