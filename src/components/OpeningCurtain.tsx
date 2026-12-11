import React from 'react';
import { motion } from 'framer-motion';
import { Music, Sparkles } from 'lucide-react';

interface OpeningCurtainProps {
  sharedTo: string;
  sharedFrom: string;
  onBegin: (withMusic: boolean) => void;
}

export function OpeningCurtain({ sharedTo, sharedFrom, onBegin }: OpeningCurtainProps) {
  const hasPersonal = Boolean(sharedTo);

  const trackGlass = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
      className="fixed inset-0 z-40 flex items-center justify-center p-5 bg-slate-950/45 backdrop-blur-[6px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        onMouseMove={trackGlass}
        className="liquid-glass rounded-[34px] w-full max-w-md p-8 sm:p-10 text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-300/15 border border-amber-200/35 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200 mb-5">
          <Sparkles className="w-3 h-3" />
          <span>{hasPersonal ? 'A Personal Solstice Journey' : 'Solstice // Aetheria · 2026'}</span>
        </div>

        <h1 className="serif-display text-5xl sm:text-6xl text-white leading-[0.98] mb-3.5">
          {hasPersonal ? `For ${sharedTo}` : 'Solstice Aetheria'}
        </h1>

        <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-8">
          {hasPersonal
            ? `${sharedFrom ? sharedFrom + ' lit' : 'Someone lit'} a wish lantern for you across five winter worlds.`
            : 'Put on headphones, scroll slowly, and journey through five distinct winter worlds — from the obsidian fjord to the aurora observatory.'}
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onBegin(true)}
            className="liquid-pill liquid-gold w-full rounded-2xl py-3.5 px-6 text-sm sm:text-base font-semibold text-amber-50 flex items-center justify-center gap-2"
          >
            <Music className="w-4 h-4" />
            <span>Begin Journey</span>
          </button>
          <button
            type="button"
            onClick={() => onBegin(false)}
            className="w-full rounded-2xl py-2.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            Enter without sound
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
