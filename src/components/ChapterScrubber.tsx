import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ACT_STOPS, jumpToProgress, scrollState } from '../store/scrollState';
import { audioEngine } from '../audio/AudioEngine';

/**
 * Adaptive Chapter Navigation:
 * - PC (sm+): Minimalist right-edge vertical hairline rail with 9 diamond ticks
 * - Mobile (<sm): Thumb-friendly bottom glass chapter pill with Prev/Next arrows & progress bar
 */
export function ChapterScrubber({ dimmed }: { dimmed: boolean }) {
  const [progress, setProgress] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setProgress(scrollState.progress);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const activeIdx = ACT_STOPS.reduce((best, act, idx) => {
    return Math.abs(act.progress - progress) < Math.abs(ACT_STOPS[best].progress - progress) ? idx : best;
  }, 0);

  const currentAct = ACT_STOPS[activeIdx];

  const goAct = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(ACT_STOPS.length - 1, nextIdx));
    audioEngine.playChime(clamped);
    jumpToProgress(ACT_STOPS[clamped].progress);
  };

  return (
    <>
      {/* Desktop PC: Right-edge vertical hairline chapter rail */}
      <nav
        aria-label="Scene chapters"
        className={`fixed right-4 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-center gap-3.5 transition-opacity duration-500 ${
          dimmed && hoveredIdx === null ? 'opacity-30 hover:opacity-100' : 'opacity-90'
        }`}
      >
        <div className="absolute top-1 bottom-1 w-[1px] bg-white/15 pointer-events-none">
          <div
            className="w-full bg-gradient-to-b from-[#9ee0ff] via-[#ffd98a] to-[#ffae66] transition-[height] duration-75"
            style={{ height: `${Math.min(100, Math.max(0, progress * 100))}%` }}
          />
        </div>

        {ACT_STOPS.map((act, idx) => {
          const isActive = idx === activeIdx;
          const isHover = idx === hoveredIdx;
          return (
            <div key={act.id} className="relative flex items-center">
              {isHover && (
                <div className="absolute right-6 whitespace-nowrap liquid-pill rounded-full px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-[#f3f8ff]/95 pointer-events-none">
                  {act.short}
                </div>
              )}
              <button
                type="button"
                aria-label={act.label}
                onMouseEnter={() => {
                  setHoveredIdx(idx);
                  audioEngine.playUiTick();
                }}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => goAct(idx)}
                className="relative z-10 w-4 h-4 flex items-center justify-center cursor-pointer group"
              >
                <span
                  className={`block rotate-45 transition-all duration-300 ${
                    isActive
                      ? 'w-2 h-2 bg-[#ffd98a] shadow-[0_0_10px_rgba(255,217,138,0.95)]'
                      : 'w-1.5 h-1.5 bg-white/40 group-hover:bg-white/90 group-hover:scale-125'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </nav>

      {/* Mobile: Thumb-friendly bottom Liquid Glass chapter pill with Prev/Next taps */}
      <div
        className="sm:hidden fixed left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 liquid-pill rounded-full px-2 py-1.5"
        style={{ bottom: 'max(14px, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          aria-label="Previous chapter"
          disabled={activeIdx === 0}
          onClick={() => goAct(activeIdx - 1)}
          className="w-8 h-8 rounded-full bg-white/10 active:bg-white/25 disabled:opacity-30 flex items-center justify-center text-white"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center min-w-[134px] px-1">
          <div className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#f2f7ff] truncate max-w-[140px]">
            {String(activeIdx + 1).padStart(2, '0')} · {currentAct.short}
          </div>
          <div className="mt-1 w-24 h-[2px] rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#9ee0ff] via-[#ffd98a] to-[#ffae66]"
              style={{ width: `${Math.min(100, Math.max(4, progress * 100))}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          aria-label="Next chapter"
          disabled={activeIdx === ACT_STOPS.length - 1}
          onClick={() => goAct(activeIdx + 1)}
          className="w-8 h-8 rounded-full bg-white/10 active:bg-white/25 disabled:opacity-30 flex items-center justify-center text-white"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </>
  );
}
