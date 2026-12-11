import { CHAPTERS } from '../data/sanctuaryContent';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

export function ChapterSpine() {
  const activeChapter = useSanctuaryStore((s) => s.activeChapter);
  const setScrollTarget = useSanctuaryStore((s) => s.setScrollTarget);

  return (
    <nav
      aria-label="Odyssey chapters"
      className="fixed right-4 sm:right-7 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end gap-3.5"
    >
      {CHAPTERS.map((ch) => {
        const isActive = ch.index === activeChapter;
        return (
          <button
            key={ch.index}
            type="button"
            onClick={() => setScrollTarget(ch.scrollStop)}
            title={`Chapter ${ch.roman} · ${ch.shortName}`}
            className="group flex items-center gap-2.5 py-1"
          >
            <span className="hidden sm:inline text-[11px] font-medium tracking-wider uppercase text-white/0 group-hover:text-white/95 transition cinema-text">
              {ch.shortName}
            </span>
            <span
              className={`block w-2 rounded-full border transition-all duration-300 ${
                isActive
                  ? 'h-7 bg-gradient-to-b from-amber-100 to-amber-400 border-amber-100 shadow-[0_0_14px_rgba(245,200,110,0.75)]'
                  : 'h-2 bg-white/30 border-white/40 group-hover:bg-white/65'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
