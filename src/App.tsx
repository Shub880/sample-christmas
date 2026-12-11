import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye } from 'lucide-react';
import { ValleyExperience } from './scene/ValleyExperience';
import { OpeningCurtain } from './components/OpeningCurtain';
import { BottomDock } from './components/BottomDock';
import { TopControls } from './components/TopControls';
import { AtmospherePanel } from './components/AtmospherePanel';
import { KeepsakeJournalModal } from './components/KeepsakeJournalModal';
import { LetterAndWishModals } from './components/LetterAndWishModals';
import { useValleyStore } from './store/useValleyStore';

export default function App() {
  const entered = useValleyStore((s) => s.entered);
  const photoMode = useValleyStore((s) => s.photoMode);
  const setPhotoMode = useValleyStore((s) => s.setPhotoMode);
  const toast = useValleyStore((s) => s.toast);

  // Pointer-tracked Apple Liquid Glass specular reflection coordinates
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#040814]">
      {/* Full-bleed Open-World 3D Winter Valley */}
      <div className="absolute inset-0">
        <ValleyExperience />
      </div>

      {/* Minimal Atmospheric Entry Overlay */}
      <OpeningCurtain />

      {/* Clean Apple Liquid Glass HUD (zero top-left SOLSTICE badge, zero AI chapter cards) */}
      {entered && !photoMode && (
        <>
          <TopControls />
          <AtmospherePanel />
          <KeepsakeJournalModal />
          <BottomDock />
        </>
      )}

      {/* Restore HUD button when in Photo / Cinema Mode */}
      {entered && photoMode && (
        <button
          onClick={() => setPhotoMode(false)}
          className="fixed bottom-5 right-5 z-30 liquid-pill rounded-full px-3.5 py-2 text-xs text-white/90 flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Show Controls (H)</span>
        </button>
      )}

      {/* Subtle Discovery / Lantern Toast */}
      <AnimatePresence>
        {toast && !photoMode && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-40 liquid-pill rounded-full px-4 py-2 text-center pointer-events-none"
          >
            <div className="text-xs font-medium text-white">{toast.title}</div>
            {toast.subtitle && <div className="text-[10px] text-[#cfe0f5]/80">{toast.subtitle}</div>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals for Keepsakes & Wish Lanterns */}
      <LetterAndWishModals />
    </div>
  );
}
