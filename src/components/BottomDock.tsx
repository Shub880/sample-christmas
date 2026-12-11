import { Compass } from 'lucide-react';
import { LANDMARKS } from '../data/valleyData';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

export function BottomDock() {
  const activeLandmark = useValleyStore((s) => s.activeLandmark);
  const flyToLandmark = useValleyStore((s) => s.flyToLandmark);
  const tourMode = useValleyStore((s) => s.tourMode);
  const setTourMode = useValleyStore((s) => s.setTourMode);

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 max-w-[94vw]">
      <div className="liquid-dock rounded-full p-1.5 flex items-center gap-1 overflow-x-auto glass-scroll">
        {LANDMARKS.map((lm) => {
          const active = !tourMode && activeLandmark === lm.id;
          return (
            <button
              key={lm.id}
              onClick={() => {
                audioEngine.playChime();
                flyToLandmark(lm.id);
              }}
              title={lm.subtitle}
              className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-white/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                  : 'text-[#cde0f5]/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {lm.shortName}
            </button>
          );
        })}

        <div className="w-px h-5 bg-white/15 mx-1 shrink-0" />

        <button
          onClick={() => setTourMode(!tourMode)}
          title="Slow cinematic auto-tour across the valley"
          className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer ${
            tourMode
              ? 'bg-[#ffd27a]/25 text-[#fff1cf] border border-[#ffd27a]/40'
              : 'text-[#cde0f5]/80 hover:text-white hover:bg-white/10'
          }`}
        >
          <Compass className={`w-3.5 h-3.5 ${tourMode ? 'animate-spin' : ''}`} style={{ animationDuration: '9s' }} />
          <span>Tour</span>
        </button>
      </div>
    </div>
  );
}
