import { motion } from 'framer-motion';
import { BookOpen, Sparkles, X } from 'lucide-react';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

export function JournalDrawer() {
  const unlockedMemories = useSanctuaryStore((s) => s.unlockedMemories);
  const setJournalOpen = useSanctuaryStore((s) => s.setJournalOpen);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setJournalOpen(false);
      }}
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-sm"
    >
      <motion.aside
        initial={{ x: 380, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 380, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="liquid-glass h-full w-full max-w-md rounded-none sm:rounded-l-[32px] p-6 sm:p-7 flex flex-col"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-200" />
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-amber-200 font-semibold">
                Sanctuary Journal
              </div>
              <h2 className="serif-display text-2xl text-white">Collected Winter Memories</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setJournalOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            aria-label="Close journal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
          {unlockedMemories.length === 0 ? (
            <div className="text-center py-12 text-slate-300 text-sm leading-relaxed">
              Tap the glowing harmonic orbs in the Cathedral of Glass or trace constellations in the Observatory to collect winter memories here.
            </div>
          ) : (
            unlockedMemories.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 text-left"
              >
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-amber-200 font-semibold mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{m.chapter}</span>
                </div>
                <div className="text-sm font-semibold text-white mb-1">{m.title}</div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{m.body}</p>
              </div>
            ))
          )}
        </div>
      </motion.aside>
    </div>
  );
}
