import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye } from 'lucide-react';
import { ValleyExperience } from './scene/ValleyExperience';
import { OpeningCurtain } from './components/OpeningCurtain';
import { KineticOverlay } from './components/KineticOverlay';
import { BottomDock } from './components/BottomDock';
import { TopControls } from './components/TopControls';
import { AtmospherePanel } from './components/AtmospherePanel';
import { KeepsakeJournalModal } from './components/KeepsakeJournalModal';
import { LetterAndWishModals } from './components/LetterAndWishModals';
import { useValleyStore } from './store/useValleyStore';
import { nudgeScroll, scrollState } from './store/scrollState';

export default function App() {
  const entered = useValleyStore((s) => s.entered);
  const freeRoam = useValleyStore((s) => s.freeRoam);
  const photoMode = useValleyStore((s) => s.photoMode);
  const setPhotoMode = useValleyStore((s) => s.setPhotoMode);
  const toast = useValleyStore((s) => s.toast);

  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);

  // Pointer-tracked Apple Liquid Glass specular reflection + subtle 3D parallax
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      scrollState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Feathered Anamorphic Cinema Letterbox Bars that smoothly breathe with scroll velocity
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const vel = scrollState.absVelocity;
      const showCinema = entered && !freeRoam && !photoMode;
      const h = showCinema ? 18 + vel * 26 : 0;
      if (topBarRef.current) topBarRef.current.style.height = `${h.toFixed(1)}px`;
      if (bottomBarRef.current) bottomBarRef.current.style.height = `${h.toFixed(1)}px`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [entered, freeRoam, photoMode]);

  // Silky virtual wheel & touch scroll driving the 9-Act Anime Motion Choreography
  useEffect(() => {
    let touchStartY = 0;

    const isModalOpen = () => {
      const s = useValleyStore.getState();
      return !s.entered || s.freeRoam || s.composerOpen || s.journalOpen || !!s.activeKeepsake || !!s.activeWish;
    };

    const onWheel = (e: WheelEvent) => {
      if (isModalOpen()) return;
      e.preventDefault();
      nudgeScroll(e.deltaY / 14500);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isModalOpen()) return;
      const y = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - y;
      touchStartY = y;
      nudgeScroll(dy / 5600);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#040814]">
      {/* Full-bleed 3D Winter Valley */}
      <div className="absolute inset-0">
        <ValleyExperience />
      </div>

      {/* Smooth Feathered Anamorphic Cinema Letterbox Bars (zero harsh hard edges) */}
      <div
        ref={topBarRef}
        className="pointer-events-none fixed top-0 left-0 right-0 z-10 transition-[height] duration-150 ease-out"
        style={{
          height: '0px',
          background: 'linear-gradient(to bottom, rgba(3, 6, 15, 0.84) 0%, rgba(3, 6, 15, 0.42) 55%, rgba(3, 6, 15, 0) 100%)'
        }}
      />
      <div
        ref={bottomBarRef}
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 transition-[height] duration-150 ease-out"
        style={{
          height: '0px',
          background: 'linear-gradient(to top, rgba(3, 6, 15, 0.84) 0%, rgba(3, 6, 15, 0.42) 55%, rgba(3, 6, 15, 0) 100%)'
        }}
      />

      {/* Minimal Atmospheric Entry Curtain */}
      <OpeningCurtain />

      {/* Scroll-Choreographed Kinetic Typography & Timeline (in default Scroll Edit Mode) */}
      {entered && !photoMode && <KineticOverlay />}

      {/* Clean Apple Liquid Glass HUD */}
      {entered && !photoMode && (
        <>
          <TopControls />
          <AtmospherePanel />
          <KeepsakeJournalModal />
          {freeRoam && <BottomDock />}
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
