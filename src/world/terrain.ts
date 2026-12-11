// Expanded 360x360 continuous procedural heightmap for Wintervale v5.
// Every building, tree, arch, viaduct pier, carousel, and keepsake queries getTerrainHeight(x, z).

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
  let h = fbm2(x * 0.02, z * 0.02, 4) * 2.4 + 0.65;

  // 1. Central Evergreen Square around (0, 0)
  const plazaMask = 1 - smoothstep(12, 22, Math.hypot(x, z));
  h = h * (1 - plazaMask) + 0.0 * plazaMask;

  // 2. Cathedral Gate & Lantern Avenue (0, 14..58)
  if (z > 10 && z < 66) {
    const aveMask =
      (1 - smoothstep(5.5, 13.5, Math.abs(x))) *
      smoothstep(10, 18, z) *
      (1 - smoothstep(56, 66, z));
    h = h * (1 - aveMask) + 0.15 * aveMask;
  }

  // 3. Expanded 8-Cabin Nordic Lantern Village shelf around (-30, -4)
  const dVillage = Math.hypot((x + 30) / 1.25, (z + 4) / 1.25);
  const villageMask = 1 - smoothstep(16, 28, dVillage);
  h = h * (1 - villageMask) + 1.15 * villageMask;

  // 4. Frozen Mirror Lake basin around (28, 12)
  const dLake = Math.hypot((x - 28) / 19.5, (z - 12) / 15.0);
  const lakeMask = 1 - smoothstep(0.55, 1.18, dLake);
  h = h * (1 - lakeMask) + -1.85 * lakeMask;

  // 5. East Lakeside Crystal Carousel & Gazebo terrace at (52, 20)
  const dCarousel = Math.hypot(x - 52, z - 20);
  const carouselMask = 1 - smoothstep(8.5, 17, dCarousel);
  h = h * (1 - carouselMask) + 0.9 * carouselMask;

  // 6. Frozen Creek connecting waterfall (34, -22) to lake (28, 4)
  if (z > -26 && z < 4) {
    const creekX = 31 + Math.sin(z * 0.14) * 2.6;
    const dCreek = Math.abs(x - creekX);
    const creekMask =
      (1 - smoothstep(2.2, 6.2, dCreek)) *
      smoothstep(-26, -20, z) *
      (1 - smoothstep(-2, 4, z));
    h = h * (1 - creekMask) + -0.95 * creekMask;
  }

  // 7. Frozen Waterfall Cliff behind (42, -35)
  const dCliff = Math.hypot((x - 42) / 1.1, (z + 35) / 0.85);
  h += (1 - smoothstep(7, 22, dCliff)) * (19.5 + fbm2(x * 0.12, z * 0.12, 3) * 4.5);
  const grottoMask = 1 - smoothstep(4, 10, Math.hypot(x - 32, z + 23));
  h = h * (1 - grottoMask) + -0.2 * grottoMask;

  // 8. Whispering Pine Forest & Wishing Shrine clearing around (-32, -38)
  const shrineMask = 1 - smoothstep(8, 18, Math.hypot(x + 32, z + 38));
  h = h * (1 - shrineMask) + 2.8 * shrineMask;

  // 9. Hilltop Starlight Observatory plateau around (0, -56)
  const obsHill = (1 - smoothstep(10, 30, Math.hypot(x / 1.15, z + 56))) * 10.8;
  h += obsHill;
  const obsFlat = 1 - smoothstep(7.5, 13, Math.hypot(x / 1.15, z + 56));
  h = h * (1 - obsFlat) + 11.4 * obsFlat;

  // 9b. Eastern Ridge Grand Clocktower Plaza plateau at (46, -8)
  const clockMask = 1 - smoothstep(8.5, 16.5, Math.hypot(x - 46, z + 8));
  h = h * (1 - clockMask) + 2.4 * clockMask;

  // 9c. Western North Star Covered Bridge terrace at (-46, 22)
  const bridgeMask = 1 - smoothstep(10.5, 18.5, Math.hypot(x + 46, z - 22));
  h = h * (1 - bridgeMask) + 1.4 * bridgeMask;

  // 10. Sweeping 360-degree Alpine Mountain Ring enclosing the expanded 360x360 valley (r = 88..175)
  const dist = Math.hypot(x, z);
  if (dist > 102) {
    const ring = smoothstep(102, 188, dist);
    const ridgeNoise = Math.abs(fbm2(x * 0.028 + 4.1, z * 0.028 - 2.7, 4));
    const angularPeaks = 0.65 + 0.35 * Math.sin(Math.atan2(z, x) * 8.0 + 1.1);
    h += ring * (34 + ridgeNoise * 48) * angularPeaks;
  }

  return h;
}

export function isClearedForStructure(x: number, z: number): boolean {
  if (Math.hypot(x, z) < 20) return true; // Evergreen Square
  if (Math.abs(x) < 10.5 && z > 10 && z < 64) return true; // Cathedral Gate & Avenue
  if (Math.hypot((x + 30) / 1.3, (z + 4) / 1.3) < 23) return true; // Expanded Nordic Village
  if (Math.hypot((x - 28) / 22.5, (z - 12) / 18.0) < 1.08) return true; // Mirror Lake
  if (Math.hypot(x - 52, z - 20) < 13.5) return true; // East Lakeside Carousel & Gazebo
  if (Math.hypot(x - 35, z + 27) < 15.5) return true; // Frozen Waterfall & Bridge
  if (Math.hypot(x + 32, z + 38) < 11.5) return true; // Pine Shrine Clearing
  if (Math.hypot(x, z + 56) < 16.5) return true; // Starlight Observatory
  if (Math.hypot(x - 46, z + 8) < 12.5) return true; // Clocktower Plaza
  if (Math.hypot(x + 46, z - 22) < 13.5) return true; // Covered Bridge

  // Keep connecting paths & camera spline sightlines clear of foreground pine trees
  if (Math.abs(z + 2) < 4.5 && x > -26 && x < 0) return true;
  if (Math.abs(x) < 4.5 && z < -12 && z > -46) return true;

  const camSpots: [number, number][] = [
    [0, 62], [0, 32], [12, 16], [0, 20], [-12, 12],
    [-18, 8], [-27, -2], [-22, -14], [-42, -26],
    [10, 26], [38, 22], [17, -13], [-18, -24], [14, -41]
  ];
  for (const [cx, cz] of camSpots) {
    if (Math.hypot(x - cx, z - cz) < 8.5) return true;
  }
  return false;
}
