// High-frequency mutable scroll & cinema state shared between Lenis, GSAP ScrollTrigger,
// Theatre.js camera choreography, three.quarks VFX, and post-processing (zero React re-renders).

export const scrollState = {
  target: 0,         // desired scroll progress [0..1]
  progress: 0,       // smoothly damped scroll progress [0..1]
  velocity: 0,       // instantaneous signed scroll velocity
  absVelocity: 0,    // smoothed absolute speed [0..1] for anime motion FX
  whipFactor: 0,     // 0 at slow-mo hero beat, 1 at peak whip transition
  dofFocus: 0.025,   // normalized DepthOfField focus distance driven by Theatre.js
  mouseX: 0,         // normalized pointer [-1..1]
  mouseY: 0,
  reducedMotion: false,
  lenisScroller: null as ((p: number, immediate?: boolean) => void) | null
};

export const ACT_STOPS = [
  { id: 'belfry', label: '01 · The Belfry Gate', short: 'Belfry Gate', progress: 0.03 },
  { id: 'evergreen', label: '02 · Evergreen Square', short: 'Evergreen Square', progress: 0.17 },
  { id: 'village', label: '03 · Lantern Village', short: 'Lantern Village', progress: 0.30 },
  { id: 'express', label: '04 · Midnight Express', short: 'Midnight Express', progress: 0.42 },
  { id: 'lake', label: '05 · Mirror Lake & Carousel', short: 'Mirror Lake', progress: 0.54 },
  { id: 'icefall', label: '06 · Frozen Icefall', short: 'Frozen Icefall', progress: 0.66 },
  { id: 'pines', label: '07 · Whispering Pines', short: 'Whispering Pines', progress: 0.76 },
  { id: 'lanterns', label: '08 · Sky of Wishes', short: 'Sky of Wishes', progress: 0.86 },
  { id: 'finale', label: '09 · Merry Christmas', short: 'Merry Christmas', progress: 0.96 }
];

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function jumpToProgress(p: number) {
  const clamped = clamp01(p);
  scrollState.target = clamped;
  if (scrollState.lenisScroller) {
    scrollState.lenisScroller(clamped);
  }
}

export function nudgeScroll(delta: number) {
  const next = clamp01(scrollState.target + delta);
  scrollState.target = next;
  if (scrollState.lenisScroller) {
    scrollState.lenisScroller(next);
  }
}
