// High-frequency mutable scroll state updated in requestAnimationFrame
// so Three.js useFrame hooks read exact scroll progress & velocity at 60-120fps
// with zero React re-render overhead.

export const scrollState = {
  target: 0,       // desired scroll progress [0..1]
  progress: 0,     // smoothly damped scroll progress [0..1]
  velocity: 0,     // instantaneous signed scroll velocity
  absVelocity: 0,  // smoothed absolute speed [0..1] for anime motion FX
  mouseX: 0,       // normalized pointer [-1..1]
  mouseY: 0
};

export const ACT_STOPS = [
  { id: 'moonrise', label: '01 · Moonrise', progress: 0.04 },
  { id: 'evergreen', label: '02 · Evergreen', progress: 0.24 },
  { id: 'village', label: '03 · Lantern Street', progress: 0.44 },
  { id: 'icefall', label: '04 · Mirror & Ice', progress: 0.62 },
  { id: 'lanterns', label: '05 · Sky of Wishes', progress: 0.80 },
  { id: 'finale', label: '06 · Merry Christmas', progress: 0.96 }
];

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function jumpToProgress(p: number) {
  scrollState.target = clamp01(p);
}

export function nudgeScroll(delta: number) {
  scrollState.target = clamp01(scrollState.target + delta);
}
