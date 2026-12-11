import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, ChevronsDown, Flame, RotateCcw, Send, Sparkles, Star } from 'lucide-react';
import { CHAPTERS } from '../data/sanctuaryContent';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

interface ChapterOverlayProps {
  sharedTo: string;
}

export function ChapterOverlay({ sharedTo }: ChapterOverlayProps) {
  const activeChapter = useSanctuaryStore((s) => s.activeChapter);
  const completedConstellations = useSanctuaryStore((s) => s.completedConstellations);
  const unlockedMemories = useSanctuaryStore((s) => s.unlockedMemories);
  const setComposerOpen = useSanctuaryStore((s) => s.setComposerOpen);
  const setJournalOpen = useSanctuaryStore((s) => s.setJournalOpen);
  const setScrollTarget = useSanctuaryStore((s) => s.setScrollTarget);

  const chapter = CHAPTERS[activeChapter] || CHAPTERS[0];

  const trackGlass = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  // Chapter V: Centered Starlight Keepsake Summit Card
  if (activeChapter === 4) {
    return (
      <AnimatePresence mode="wait">
        <motion.section
          key="chapter-4"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-20 sm:bottom-16 z-20 flex justify-center pointer-events-none"
        >
          <div
            onMouseMove={trackGlass}
            className="liquid-glass pointer-events-auto rounded-[32px] w-full max-w-lg p-6 sm:p-8 text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-300/15 border border-amber-200/35 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200 mb-3">
              <Star className="w-3 h-3" />
              <span>Merry Christmas · 2026</span>
            </div>
            <h2 className="serif-display text-4xl sm:text-5xl text-white leading-[1.04]">
              {sharedTo ? `Warmest wishes, ${sharedTo}.` : chapter.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">{chapter.body}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="liquid-pill liquid-gold rounded-full px-5 py-2.5 text-sm font-semibold text-amber-50 inline-flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Create Personal Card</span>
              </button>
              <button
                type="button"
                onClick={() => setJournalOpen(true)}
                className="liquid-pill rounded-full px-4 py-2.5 text-sm font-medium text-white inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4 text-amber-200" />
                <span>Journal ({unlockedMemories.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setScrollTarget(0)}
                className="liquid-pill rounded-full px-4 py-2.5 text-sm font-medium text-white inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-sky-200" />
                <span>Replay</span>
              </button>
            </div>
          </div>
        </motion.section>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={`chapter-${activeChapter}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="fixed bottom-16 sm:bottom-20 left-6 sm:left-12 right-14 max-w-xl z-20 pointer-events-none"
      >
        <div className={`text-xs font-semibold uppercase tracking-[0.22em] cinema-text mb-2 ${chapter.accentClass}`}>
          {chapter.kicker}
        </div>
        <h2 className="serif-display text-4xl sm:text-6xl text-white leading-[1.01] cinema-text">
          {activeChapter === 0 && sharedTo ? `Merry Christmas, ${sharedTo}.` : chapter.title}
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-100 leading-relaxed max-w-md cinema-text">
          {chapter.body}
        </p>

        {activeChapter === 0 && (
          <div className="mt-5 flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-amber-200/95 cinema-text animate-pulse">
            <ChevronsDown className="w-4 h-4" />
            <span>Scroll to fly through the portal</span>
          </div>
        )}

        {activeChapter === 2 && (
          <div className="mt-5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="liquid-pill liquid-gold rounded-full px-5 py-2.5 text-sm font-semibold text-amber-50 inline-flex items-center gap-2"
            >
              <Flame className="w-4 h-4 text-amber-100" />
              <span>Light a Wish Lantern</span>
            </button>
          </div>
        )}

        {activeChapter === 3 && (
          <div className="mt-4 inline-flex items-center gap-2 liquid-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-emerald-100">
            <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
            <span>{completedConstellations.length} / 3 Winter Constellations Awakened</span>
          </div>
        )}
      </motion.section>
    </AnimatePresence>
  );
}
