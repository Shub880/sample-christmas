import { motion, AnimatePresence } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

export function OpeningCurtain() {
  const entered = useValleyStore((s) => s.entered);
  const setEntered = useValleyStore((s) => s.setEntered);

  const handleEnter = () => {
    audioEngine.start();
    setEntered(true);
  };

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center bg-[#040814]/55 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg flex flex-col items-center"
          >
            <p className="text-[11px] uppercase tracking-[0.34em] text-[#b9d4f2]/80 mb-4">
              December 2026
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl font-normal tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.55)]">
              Wintervale
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#d7e5f5]/85 max-w-md font-light">
              A quiet alpine valley in the middle of winter. Roam freely, listen to the snow, and leave a lantern in the sky.
            </p>

            <button
              onClick={handleEnter}
              className="mt-9 liquid-warm rounded-full px-7 py-3.5 text-sm font-medium text-[#fff9ec] flex items-center gap-2.5 hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#ffd78a]" />
              <span>Enter with Sound</span>
            </button>

            <p className="mt-5 text-[11px] text-[#9eb6d4]/70 tracking-wide">
              Scroll to glide through the film · Click keepsakes & lanterns · Free Roam anytime
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
