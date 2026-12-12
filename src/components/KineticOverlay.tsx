import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Share2, Sparkles } from 'lucide-react';
import { ACT_STOPS, jumpToProgress, scrollState } from '../store/scrollState';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';
import { getGreetingParams } from '../utils/greetingParams';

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
    start: -0.04,
    peak: 0.0,
    end: 0.11,
    eyebrow: 'XII · XXV · XXVI',
    line1: 'Winter',
    line2: 'Awakens',
    caption: 'Scroll slowly through the Belfry Gate into Wintervale',
    align: 'left'
  },
  {
    start: 0.12,
    peak: 0.18,
    end: 0.25,
    eyebrow: '02 · EVERGREEN SQUARE',
    line1: 'Light',
    line2: 'Every Bough',
    caption: 'Click the tree to send a golden celesta wave upward',
    align: 'right'
  },
  {
    start: 0.26,
    peak: 0.31,
    end: 0.37,
    eyebrow: '03 · LANTERN VILLAGE',
    line1: 'Warmth',
    line2: 'Behind the Frost',
    caption: 'Eight timber chalets, woodsmoke, and glowing eaves',
    align: 'left'
  },
  {
    start: 0.38,
    peak: 0.43,
    end: 0.49,
    eyebrow: '04 · ALPINE VIADUCT',
    line1: 'Midnight',
    line2: 'Express',
    caption: 'Steam clouds drifting across eleven stone arches',
    align: 'right'
  },
  {
    start: 0.5,
    peak: 0.55,
    end: 0.61,
    eyebrow: '05 · MIRROR LAKE & ROTUNDA',
    line1: 'Still Ice',
    line2: 'Golden Glass',
    caption: 'A spinning lakeside carousel reflected in arctic ice',
    align: 'left'
  },
  {
    start: 0.62,
    peak: 0.67,
    end: 0.72,
    eyebrow: '06 · FROZEN ICEFALL',
    line1: 'Frozen',
    line2: 'Cascade',
    caption: 'Glacial columns rising above the stone footbridge',
    align: 'right'
  },
  {
    start: 0.73,
    peak: 0.77,
    end: 0.82,
    eyebrow: '07 · WHISPERING PINES',
    line1: 'Quiet',
    line2: 'Sanctuary',
    caption: 'Paper charms and a frost stag in the moonlit clearing',
    align: 'left'
  },
  {
    start: 0.83,
    peak: 0.87,
    end: 0.92,
    eyebrow: '08 · STARLIGHT RIDGE',
    line1: 'A Sky',
    line2: 'Full of Wishes',
    caption: 'Click any drifting lantern to read its Christmas note',
    align: 'right'
  },
  {
    start: 0.92,
    peak: 0.96,
    end: 1.04,
    eyebrow: 'WINTERVALE · 2026',
    line1: 'Merry',
    line2: 'Christmas',
    caption: 'May your year ahead be peaceful, warm, and unforgettable.',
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
  const setShareOpen = useValleyStore((s) => s.setShareOpen);
  const greeting = useMemo(() => getGreetingParams(), []);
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
      <div className="fixed inset-0 z-20 pointer-events-none overflow-hidden">
        {BEATS.map((beat) => {
          const { opacity, offsetY, blur, tracking } = computeBeatEnvelope(p, beat.start, beat.peak, beat.end);
          if (opacity < 0.015) return null;

          const alignClass =
            beat.align === 'center'
              ? 'inset-x-0 bottom-[15vh] flex flex-col items-center text-center px-6'
              : beat.align === 'right'
                ? 'right-8 sm:right-14 bottom-[13vh] flex flex-col items-end text-right max-w-md'
                : 'left-10 sm:left-16 bottom-[13vh] flex flex-col items-start text-left max-w-md';

          const line2Text = beat.isFinale && greeting.to ? `Christmas, ${greeting.to}` : beat.line2;
          const captionText =
            beat.isFinale && greeting.from
              ? `${beat.caption} — With warmth, ${greeting.from}.`
              : beat.caption;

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
                <span className="block italic text-[#e3f0ff]/95">{line2Text}</span>
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-[#d6e6fa]/85 font-light drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                {captionText}
              </p>

              {beat.isFinale && (
                <div className="mt-6 pointer-events-auto flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    onClick={() => {
                      audioEngine.playChime(6);
                      setComposerOpen(true);
                    }}
                    className="liquid-warm rounded-full px-6 py-3 text-xs sm:text-sm font-medium text-[#fff9ec] flex items-center gap-2 hover:scale-[1.04] active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#ffd985]" />
                    <span>Release Your Sky Lantern</span>
                  </button>

                  <button
                    onClick={() => {
                      audioEngine.playChime(4);
                      setShareOpen(true);
                    }}
                    className="liquid-pill rounded-full px-5 py-3 text-xs sm:text-sm font-medium text-[#e4f0ff] flex items-center gap-2 hover:scale-[1.04] active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-[#9fd4ff]" />
                    <span>Send a Postcard</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 9-Act Whisper-Thin Left-Edge Apple Liquid Glass Timeline Scrubber */}
      <div className="fixed left-4 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-center">
        <div className="relative flex flex-col items-center gap-3 py-2">
          <div className="absolute top-2 bottom-2 w-[1.5px] bg-white/15 rounded-full overflow-hidden">
            <div
              className="w-full bg-gradient-to-b from-[#9fd8ff] via-[#ffd98a] to-[#ffbe6b] rounded-full"
              style={{ height: `${Math.round(p * 100)}%` }}
            />
          </div>
          {ACT_STOPS.map((stop, idx) => {
            const nextP = ACT_STOPS[idx + 1]?.progress ?? 1.05;
            const active = p >= stop.progress - 0.05 && p < nextP - 0.04;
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

      {p < 0.04 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-1 opacity-80 animate-pulse">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#cde0f5]/85">Scroll</span>
          <ChevronDown className="w-4 h-4 text-[#ffd98a]" />
        </div>
      )}
    </>
  );
}
