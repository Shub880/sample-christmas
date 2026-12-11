import { useEffect, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import { ACT_STOPS, jumpToProgress, scrollState } from '../store/scrollState';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

interface BeatSpec {
  start: number;
  peak: number;
  end: number;
  eyebrow: string;
  line1: string;
  line2: string;
  caption: string;
  align: 'left' | 'right' | 'center';
  isFinale?: boolean;
}

const BEATS: BeatSpec[] = [
  {
    start: -0.05,
    peak: 0.0,
    end: 0.16,
    eyebrow: 'XII · XXV · XXVI',
    line1: 'Winter',
    line2: 'Begins',
    caption: 'Scroll slowly to glide through the valley',
    align: 'left'
  },
  {
    start: 0.17,
    peak: 0.25,
    end: 0.35,
    eyebrow: '02 · EVERGREEN SQUARE',
    line1: 'Light',
    line2: 'Every Bough',
    caption: 'Click the tree to send a celesta wave upward',
    align: 'right'
  },
  {
    start: 0.36,
    peak: 0.44,
    end: 0.53,
    eyebrow: '03 · LANTERN STREET',
    line1: 'Warmth',
    line2: 'Behind the Frost',
    caption: 'Woodsmoke, glowing windows, and midnight bells',
    align: 'left'
  },
  {
    start: 0.54,
    peak: 0.63,
    end: 0.72,
    eyebrow: '04 · MIRROR & ICEFALL',
    line1: 'Still Ice',
    line2: 'Living Sky',
    caption: 'Where the aurora meets the frozen creek',
    align: 'right'
  },
  {
    start: 0.73,
    peak: 0.81,
    end: 0.89,
    eyebrow: '05 · STARLIGHT RIDGE',
    line1: 'A Hundred',
    line2: 'Wishes Rising',
    caption: 'Click any drifting lantern to read its wish',
    align: 'left'
  },
  {
    start: 0.9,
    peak: 0.96,
    end: 1.02,
    eyebrow: 'WINTERVALE · 2026',
    line1: 'Merry',
    line2: 'Christmas',
    caption: 'May your year ahead be peaceful, warm, and bright.',
    align: 'center',
    isFinale: true
  }
];

function computeBeatEnvelope(p: number, start: number, peak: number, end: number) {
  if (p < start || p > end) return { opacity: 0, offsetY: 28, blur: 10, tracking: 0.12 };
  let env = 1;
  if (p < peak) {
    const t = (p - start) / Math.max(0.001, peak - start);
    env = t * t * (3 - 2 * t);
  } else if (end <= 1.0) {
    const t = 1 - (p - peak) / Math.max(0.001, end - peak);
    env = t * t * (3 - 2 * t);
  }
  const signed = (p - peak) / Math.max(0.001, (end - start) * 0.5);
  return {
    opacity: Math.max(0, Math.min(1, env)),
    offsetY: -signed * 26,
    blur: (1 - env) * 9,
    tracking: (1 - env) * 0.08
  };
}

export function KineticOverlay() {
  const freeRoam = useValleyStore((s) => s.freeRoam);
  const setComposerOpen = useValleyStore((s) => s.setComposerOpen);
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setP(scrollState.progress);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (freeRoam) return null;

  return (
    <>
      {/* Pure Kinetic Editorial Typography — ZERO dark boxes, pure anime-cinema motion */}
      <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
        {BEATS.map((beat) => {
          const { opacity, offsetY, blur, tracking } = computeBeatEnvelope(p, beat.start, beat.peak, beat.end);
          if (opacity < 0.015) return null;

          const alignClass =
            beat.align === 'center'
              ? 'inset-x-0 bottom-[16vh] flex flex-col items-center text-center px-6'
              : beat.align === 'right'
                ? 'right-8 sm:right-14 bottom-[14vh] flex flex-col items-end text-right max-w-md'
                : 'left-10 sm:left-16 bottom-[14vh] flex flex-col items-start text-left max-w-md';

          return (
            <div
              key={beat.eyebrow}
              className={`absolute ${alignClass}`}
              style={{
                opacity,
                transform: `translate3d(0, ${offsetY.toFixed(1)}px, 0)`,
                filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none'
              }}
            >
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#ffd994]/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                {beat.eyebrow}
              </span>
              <h2
                className="font-serif text-5xl sm:text-7xl font-normal leading-[0.94] text-white mt-2 drop-shadow-[0_8px_32px_rgba(0,6,20,0.85)]"
                style={{ letterSpacing: `${(-0.02 + tracking).toFixed(3)}em` }}
              >
                <span className="block">{beat.line1}</span>
                <span className="block italic text-[#e3f0ff]/95">{beat.line2}</span>
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-[#d6e6fa]/85 font-light drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                {beat.caption}
              </p>

              {beat.isFinale && (
                <button
                  onClick={() => {
                    audioEngine.playChime(6);
                    setComposerOpen(true);
                  }}
                  className="mt-6 pointer-events-auto liquid-warm rounded-full px-6 py-3 text-xs sm:text-sm font-medium text-[#fff9ec] flex items-center gap-2 hover:scale-[1.04] active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#ffd985]" />
                  <span>Release Your Sky Lantern</span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Whisper-Thin Left-Edge Apple Liquid Glass Timeline Scrubber */}
      <div className="fixed left-4 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-center gap-3">
        <div className="relative flex flex-col items-center gap-4 py-2">
          <div className="absolute top-2 bottom-2 w-[1.5px] bg-white/15 rounded-full overflow-hidden">
            <div
              className="w-full bg-gradient-to-b from-[#9fd8ff] via-[#ffd98a] to-[#ffbe6b] rounded-full"
              style={{ height: `${Math.round(p * 100)}%` }}
            />
          </div>
          {ACT_STOPS.map((stop, idx) => {
            const nextP = ACT_STOPS[idx + 1]?.progress ?? 1.05;
            const active = p >= stop.progress - 0.08 && p < nextP - 0.06;
            return (
              <button
                key={stop.id}
                onClick={() => {
                  audioEngine.playChime(idx);
                  jumpToProgress(stop.progress);
                }}
                title={stop.label}
                className="group relative z-10 flex items-center cursor-pointer p-1"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? 'w-2.5 h-2.5 bg-[#ffd98a] shadow-[0_0_12px_rgba(255,217,138,0.9)]'
                      : 'w-1.5 h-1.5 bg-white/45 group-hover:bg-white/90'
                  }`}
                />
                <span className="pointer-events-none absolute left-5 px-2.5 py-1 rounded-full liquid-pill text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                  {stop.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Scroll Cue at start of film */}
      {p < 0.06 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1 opacity-80 animate-pulse">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#cde0f5]/85">Scroll</span>
          <ChevronDown className="w-4 h-4 text-[#ffd98a]" />
        </div>
      )}
    </>
  );
}
