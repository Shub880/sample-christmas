import { useEffect, useState } from 'react';
import { ACT_STOPS, jumpToProgress, scrollState } from '../store/scrollState';
import { audioEngine } from '../audio/AudioEngine';

/**
 * Ultra-minimal right-edge hairline chapter scrubber with 9 diamond act ticks.
 * Hovering reveals a sleek micro-pill; clicking smoothly anime-whips via Lenis.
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

  return (
    <nav
      aria-label="Scene chapters"
      className={`fixed right-4 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-center gap-3.5 transition-opacity duration-500 ${
        dimmed && hoveredIdx === null ? 'opacity-30 hover:opacity-100' : 'opacity-90'
      }`}
    >
      {/* Vertical hairline progress rail */}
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
              onClick={() => {
                audioEngine.playChime(idx);
                jumpToProgress(act.progress);
              }}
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
  );
}
