// High-frequency mutable scroll state updated in requestAnimationFrame
// Expanded 9-Act Anime-Cinema Scroll Timeline!

export const scrollState = {
  target: 0,       // desired scroll progress [0..1]
  progress: 0,     // smoothly damped scroll progress [0..1]
  velocity: 0,     // instantaneous signed scroll velocity
  absVelocity: 0,  // smoothed absolute speed [0..1] for anime motion FX
  mouseX: 0,       // normalized pointer [-1..1]
  mouseY: 0
};

export const ACT_STOPS = [
  { id: 'belfry', label: '01 · The Belfry Gate', progress: 0.03 },
  { id: 'evergreen', label: '02 · Evergreen Square', progress: 0.17 },
  { id: 'village', label: '03 · Lantern Village', progress: 0.30 },
  { id: 'express', label: '04 · Midnight Express', progress: 0.42 },
  { id: 'lake', label: '05 · Mirror Lake & Carousel', progress: 0.54 },
  { id: 'icefall', label: '06 · Frozen Icefall', progress: 0.66 },
  { id: 'pines', label: '07 · Whispering Pines', progress: 0.76 },
  { id: 'lanterns', label: '08 · Sky of Wishes', progress: 0.86 },
  { id: 'finale', label: '09 · Merry Christmas', progress: 0.96 }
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
