import { AnimatePresence, motion } from 'framer-motion';
import { CloudSnow, Sparkles, X } from 'lucide-react';
import { AtmosphereMood, MOOD_PRESETS } from '../data/valleyData';
import { useValleyStore } from '../store/useValleyStore';

const MOOD_LIST: AtmosphereMood[] = ['aurora', 'bluehour', 'blizzard', 'starlight'];

export function AtmospherePanel() {
  const open = useValleyStore((s) => s.atmosphereOpen);
  const setOpen = useValleyStore((s) => s.setAtmosphereOpen);
  const mood = useValleyStore((s) => s.mood);
  const setMood = useValleyStore((s) => s.setMood);
  const snowIntensity = useValleyStore((s) => s.snowIntensity);
  const setSnowIntensity = useValleyStore((s) => s.setSnowIntensity);
  const auroraIntensity = useValleyStore((s) => s.auroraIntensity);
  const setAuroraIntensity = useValleyStore((s) => s.setAuroraIntensity);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:bottom-auto sm:top-16 sm:right-6 z-40 sm:w-80 liquid-glass rounded-3xl p-4 sm:p-5 max-h-[82vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-medium text-white">Valley Atmosphere</h3>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full text-[#b9d0eb]/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            {MOOD_LIST.map((id) => {
              const preset = MOOD_PRESETS[id];
              const active = mood === id;
              return (
                <button
                  key={id}
                  onClick={() => setMood(id)}
                  className={`text-left rounded-2xl p-2.5 transition-all border cursor-pointer ${
                    active
                      ? 'bg-white/18 border-white/40 text-white'
                      : 'bg-white/5 border-white/10 text-[#c9ddf5]/85 hover:bg-white/12'
                  }`}
                >
                  <div className="text-xs font-medium">{preset.label}</div>
                  <div className="text-[10px] text-[#b4cbe6]/75 mt-0.5 leading-snug">{preset.tagline}</div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3.5 text-xs">
            <label className="block">
              <div className="flex items-center justify-between text-[#d7e6f7] mb-1">
                <span className="flex items-center gap-1.5">
                  <CloudSnow className="w-3.5 h-3.5 text-[#9fd4ff]" /> Snowfall
                </span>
                <span>{Math.round(snowIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                value={Math.round(snowIntensity * 100)}
                onChange={(e) => setSnowIntensity(Number(e.target.value) / 100)}
                className="w-full glass-slider"
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between text-[#d7e6f7] mb-1">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#66f2c2]" /> Aurora Borealis
                </span>
                <span>{Math.round(auroraIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                value={Math.round(auroraIntensity * 100)}
                onChange={(e) => setAuroraIntensity(Number(e.target.value) / 100)}
                className="w-full glass-slider"
              />
            </label>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
