import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

export function WishReaderModal() {
  const activeWish = useSanctuaryStore((s) => s.activeWish);
  const setActiveWish = useSanctuaryStore((s) => s.setActiveWish);

  if (!activeWish) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveWish(null);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="liquid-glass rounded-[30px] w-full max-w-md p-7 text-center"
      >
        <div className="w-11 h-11 mx-auto rounded-full bg-amber-300/20 border border-amber-200/45 flex items-center justify-center mb-4">
          <Flame className="w-5 h-5 text-amber-200" />
        </div>
        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200 mb-1">
          For {activeWish.to}
        </div>
        <p className="serif-display text-2xl sm:text-3xl text-white leading-snug my-4">
          “{activeWish.message}”
        </p>
        <div className="text-sm text-slate-200 font-medium mb-6">— {activeWish.from}</div>
        <button
          type="button"
          onClick={() => setActiveWish(null)}
          className="liquid-pill rounded-full px-6 py-2.5 text-sm font-medium text-white"
        >
          Return to the Sky
        </button>
      </motion.div>
    </div>
  );
}
