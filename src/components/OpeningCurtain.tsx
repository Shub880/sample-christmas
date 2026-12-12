import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';
import { useDeviceProfile } from '../utils/deviceProfile';
import { getGreetingParams } from '../utils/greetingParams';

export function OpeningCurtain() {
  const entered = useValleyStore((s) => s.entered);
  const setEntered = useValleyStore((s) => s.setEntered);
  const { isMobile } = useDeviceProfile();
  const [warmup, setWarmup] = useState(0);
  const greeting = useMemo(() => getGreetingParams(), []);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((1 - Math.pow(1 - Math.min(1, elapsed / 950), 3)) * 100));
      setWarmup(pct);
      if (pct < 100) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleEnter = () => {
    audioEngine.start();
    setEntered(true);
  };

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            filter: 'blur(10px)',
            transition: { duration: 1.15, ease: [0.22, 1, 0.36, 1] }
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center bg-[#040814]/60 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg flex flex-col items-center"
          >
            {greeting.to ? (
              <p className="text-[11px] uppercase tracking-[0.34em] text-[#ffd98a]/95 mb-4">
                Merry Christmas, {greeting.to}
                {greeting.from ? ` · From ${greeting.from}` : ''}
              </p>
            ) : (
              <p className="text-[11px] uppercase tracking-[0.38em] text-[#b9d4f2]/80 mb-4">
                December 2026
              </p>
            )}
            <h1 className="font-serif text-5xl sm:text-6xl font-normal tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.55)]">
              Wintervale
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#d7e5f5]/85 max-w-md font-light">
              A quiet alpine valley in the middle of winter. {isMobile ? 'Swipe through the snow, tap the ice, and leave a lantern in the sky.' : 'Scroll through the snow, touch the ice, and leave a lantern in the sky.'}
            </p>

            {/* Editorial hairline warmup bar */}
            <div className="mt-7 w-44 flex flex-col items-center gap-2">
              <div className="w-full h-[1px] bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#9ee0ff] via-[#ffd98a] to-white transition-[width] duration-100"
                  style={{ width: `${warmup}%` }}
                />
              </div>
              <span className="text-[10px] font-mono tracking-[0.28em] text-[#c7dcf4]/65">
                {String(warmup).padStart(2, '0')} / 100
              </span>
            </div>

            <button
              onClick={handleEnter}
              className="mt-7 liquid-warm rounded-full px-7 py-3.5 text-sm font-medium text-[#fff9ec] flex items-center gap-2.5 hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#ffd78a]" />
              <span>Enter with Sound</span>
            </button>

            <p className="mt-5 text-[11px] text-[#9eb6d4]/70 tracking-wide">
              {isMobile
                ? 'Swipe up to glide · Tap lake, sky & lanterns · Free Roam anytime'
                : 'Scroll to glide · Click lake, sky & lanterns · Free Roam anytime'}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
