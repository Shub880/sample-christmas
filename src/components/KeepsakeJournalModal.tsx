import { AnimatePresence, motion } from 'framer-motion';
import { Lock, MapPin, Sparkles, X } from 'lucide-react';
import { KEEPSAKES } from '../data/valleyData';
import { useValleyStore } from '../store/useValleyStore';

export function KeepsakeJournalModal() {
  const open = useValleyStore((s) => s.journalOpen);
  const setOpen = useValleyStore((s) => s.setJournalOpen);
  const discoveredIds = useValleyStore((s) => s.discoveredIds);
  const openKeepsake = useValleyStore((s) => s.openKeepsake);
  const flyToPoint = useValleyStore((s) => s.flyToPoint);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25 }}
          className="fixed top-16 right-4 bottom-20 z-30 w-[340px] max-w-[92vw] liquid-glass rounded-3xl p-5 flex flex-col"
        >
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-serif text-2xl text-white">Valley Keepsakes</h3>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full text-[#b9d0eb]/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#bcd3ee]/75 mb-4">
            {discoveredIds.length} of {KEEPSAKES.length} hidden winter notes found. Click any clue to glide nearby.
          </p>

          <div className="flex-1 overflow-y-auto glass-scroll pr-1 space-y-2">
            {KEEPSAKES.map((k) => {
              const found = discoveredIds.includes(k.id);
              return (
                <button
                  key={k.id}
                  onClick={() => {
                    if (found) {
                      openKeepsake(k);
                      setOpen(false);
                    } else {
                      flyToPoint(
                        [k.position[0] + 6, k.position[1] + 4.5, k.position[2] + 8],
                        [k.position[0], k.position[1], k.position[2]]
                      );
                      setOpen(false);
                    }
                  }}
                  className={`w-full text-left rounded-2xl p-3 border transition-all cursor-pointer ${
                    found
                      ? 'bg-white/12 border-white/25 hover:bg-white/18'
                      : 'bg-white/4 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-white truncate">
                      {found ? k.title : 'Undiscovered Note'}
                    </span>
                    {found ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#ffd985] shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 text-[#9ab4d4]/70 shrink-0" />
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-[#b2c9e6]/75">
                    <MapPin className="w-3 h-3" />
                    <span>{k.location}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
