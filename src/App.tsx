import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye } from 'lucide-react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ValleyExperience } from './scene/ValleyExperience';
import { OpeningCurtain } from './components/OpeningCurtain';
import { KineticOverlay } from './components/KineticOverlay';
import { BottomDock } from './components/BottomDock';
import { TopControls } from './components/TopControls';
import { AtmospherePanel } from './components/AtmospherePanel';
import { KeepsakeJournalModal } from './components/KeepsakeJournalModal';
import { LetterAndWishModals } from './components/LetterAndWishModals';
import { ShareCardModal } from './components/ShareCardModal';
import { AwwwardsCursor } from './components/AwwwardsCursor';
import { ChapterScrubber } from './components/ChapterScrubber';
import { useValleyStore } from './store/useValleyStore';
import { scrollState } from './store/scrollState';
import { useDeviceProfile } from './utils/deviceProfile';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const { isMobile } = useDeviceProfile();
  const entered = useValleyStore((s) => s.entered);
  const freeRoam = useValleyStore((s) => s.freeRoam);
  const photoMode = useValleyStore((s) => s.photoMode);
  const setPhotoMode = useValleyStore((s) => s.setPhotoMode);
  const toast = useValleyStore((s) => s.toast);
  const composerOpen = useValleyStore((s) => s.composerOpen);
  const journalOpen = useValleyStore((s) => s.journalOpen);
  const shareOpen = useValleyStore((s) => s.shareOpen);
  const activeKeepsake = useValleyStore((s) => s.activeKeepsake);
  const activeWish = useValleyStore((s) => s.activeWish);

  const spacerRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const [hudDimmed, setHudDimmed] = useState(false);

  const modalOpen =
    composerOpen || journalOpen || shareOpen || Boolean(activeKeepsake) || Boolean(activeWish);
  const scrollEnabled = entered && !freeRoam && !modalOpen;

  // Respect user's prefers-reduced-motion setting automatically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      scrollState.reducedMotion = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Pointer-tracked Apple Liquid Glass specular reflection + 3D parallax + smart HUD wake
  useEffect(() => {
    let idleTimer = window.setTimeout(() => setHudDimmed(true), 4500);
    const wakeHud = () => {
      setHudDimmed(false);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setHudDimmed(true), 4500);
    };
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
      scrollState.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      wakeHud();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', wakeHud, { passive: true });
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', wakeHud);
    };
  }, []);

  // Real window-level Lenis Smooth Scroll + GSAP ScrollTrigger (tuned separately for mobile touch vs PC wheel)
  useEffect(() => {
    const spacerEl = spacerRef.current;
    if (!spacerEl) return;

    const lenis = new Lenis({
      duration: isMobile ? 1.1 : 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: isMobile ? 1.85 : 1.45
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: spacerEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        scrollState.target = self.progress;
      }
    });

    scrollState.lenisScroller = (p: number, immediate = false) => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      lenis.scrollTo(p * maxScroll, { immediate, duration: immediate ? 0 : isMobile ? 1.15 : 1.45 });
    };

    if (!scrollEnabled) {
      lenis.stop();
    } else {
      lenis.start();
    }

    return () => {
      scrollState.lenisScroller = null;
      trigger.kill();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, [scrollEnabled, isMobile]);

  // Feathered Anamorphic Cinema Letterbox Bars (slimmer on mobile portrait screens)
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const vel = scrollState.absVelocity;
      const showCinema = entered && !freeRoam && !photoMode && !scrollState.reducedMotion;
      const h = showCinema ? (isMobile ? 10 + vel * 15 : 18 + vel * 26) : 0;
      if (topBarRef.current) topBarRef.current.style.height = `${h.toFixed(1)}px`;
      if (bottomBarRef.current) bottomBarRef.current.style.height = `${h.toFixed(1)}px`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [entered, freeRoam, photoMode, isMobile]);

  return (
    <div className="relative w-full bg-[#040814]">
      {/* Fixed Full-Bleed 3D Winter Valley Canvas */}
      <div className="fixed inset-0 z-0">
        <ValleyExperience />
      </div>

      {/* Native Window Scroll Track for Lenis + GSAP ScrollTrigger (shorter & snappier on mobile!) */}
      <div
        ref={spacerRef}
        className={`relative pointer-events-none w-full ${
          scrollEnabled ? (isMobile ? 'h-[680vh]' : 'h-[900vh]') : 'h-screen'
        }`}
      />

      {/* Smooth Feathered Anamorphic Cinema Letterbox Bars */}
      <div
        ref={topBarRef}
        className="pointer-events-none fixed top-0 left-0 right-0 z-10 transition-[height] duration-150 ease-out"
        style={{
          height: '0px',
          background:
            'linear-gradient(to bottom, rgba(3, 6, 15, 0.84) 0%, rgba(3, 6, 15, 0.42) 55%, rgba(3, 6, 15, 0) 100%)'
        }}
      />
      <div
        ref={bottomBarRef}
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 transition-[height] duration-150 ease-out"
        style={{
          height: '0px',
          background:
            'linear-gradient(to top, rgba(3, 6, 15, 0.84) 0%, rgba(3, 6, 15, 0.42) 55%, rgba(3, 6, 15, 0) 100%)'
        }}
      />

      {/* Bespoke Awwwards Magnetic Glass Cursor (desktop fine-pointer only) */}
      <AwwwardsCursor />

      {/* Minimal Atmospheric Film Entry Curtain */}
      <OpeningCurtain />

      {/* Scroll-Choreographed Kinetic Typography & Timeline */}
      {entered && !photoMode && <KineticOverlay />}

      {/* Adaptive Chapter Scrubber (right-edge rail on PC, bottom thumb pill on mobile) */}
      {entered && !photoMode && !freeRoam && <ChapterScrubber dimmed={hudDimmed} />}

      {/* Clean Apple Liquid Glass HUD with smart idle restraint */}
      {entered && !photoMode && (
        <div
          className={`transition-opacity duration-500 ${
            hudDimmed && !modalOpen && !isMobile ? 'opacity-65 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <TopControls />
          <AtmospherePanel />
          <KeepsakeJournalModal />
          {freeRoam && <BottomDock />}
        </div>
      )}

      {/* Restore HUD button when in Photo / Cinema Mode */}
      {entered && photoMode && (
        <button
          onClick={() => setPhotoMode(false)}
          className="fixed bottom-5 right-5 z-30 liquid-pill rounded-full px-3.5 py-2 text-xs text-white/90 flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{isMobile ? 'Show Controls' : 'Show Controls (H)'}</span>
        </button>
      )}

      {/* Subtle Discovery / Lantern Toast */}
      <AnimatePresence>
        {toast && !photoMode && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-16 sm:top-5 left-1/2 -translate-x-1/2 z-40 liquid-pill rounded-full px-4 py-2 text-center pointer-events-none max-w-[90vw]"
          >
            <div className="text-xs font-medium text-white">{toast.title}</div>
            {toast.subtitle && <div className="text-[10px] text-[#cfe0f5]/80">{toast.subtitle}</div>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals for Keepsakes, Wish Lanterns & Live Postcard Sharing */}
      <LetterAndWishModals />
      <ShareCardModal />
    </div>
  );
}
