import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

export function DiscoveryToast() {
  const toast = useSanctuaryStore((s) => s.toast);
  const clearToast = useSanctuaryStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 6000);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-30 w-[90%] max-w-md pointer-events-auto"
        >
          <div className="liquid-glass rounded-2xl px-4 py-3.5 flex items-start gap-3">
            <div className="mt-0.5 w-7 h-7 rounded-full bg-amber-300/20 border border-amber-200/45 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-[0.16em] font-semibold text-amber-200">
                {toast.kicker}
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">{toast.title}</div>
              <p className="text-xs sm:text-sm text-slate-200 leading-snug mt-0.5">{toast.body}</p>
            </div>
            <button
              type="button"
              onClick={clearToast}
              className="text-slate-300 hover:text-white p-1"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
