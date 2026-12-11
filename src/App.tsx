import React, { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence } from 'framer-motion';
import { BookOpen, Music } from 'lucide-react';
import { Experience } from './scene/Experience';
import { useSanctuaryStore } from './store/useSanctuaryStore';
import { audioEngine } from './audio/AudioEngine';
import { OpeningCurtain } from './components/OpeningCurtain';
import { ChapterOverlay } from './components/ChapterOverlay';
import { ChapterSpine } from './components/ChapterSpine';
import { SoundPill } from './components/SoundPill';
import { WishComposerModal } from './components/WishComposerModal';
import { WishReaderModal } from './components/WishReaderModal';
import { JournalDrawer } from './components/JournalDrawer';
import { DiscoveryToast } from './components/DiscoveryToast';

export default function App() {
  const entered = useSanctuaryStore((s) => s.entered);
  const composerOpen = useSanctuaryStore((s) => s.composerOpen);
  const journalOpen = useSanctuaryStore((s) => s.journalOpen);
  const activeWish = useSanctuaryStore((s) => s.activeWish);
  const unlockedMemories = useSanctuaryStore((s) => s.unlockedMemories);
  const setEntered = useSanctuaryStore((s) => s.setEntered);
  const nudgeScroll = useSanctuaryStore((s) => s.nudgeScroll);
  const setAudioMeta = useSanctuaryStore((s) => s.setAudioMeta);
  const setActiveWish = useSanctuaryStore((s) => s.setActiveWish);
  const setJournalOpen = useSanctuaryStore((s) => s.setJournalOpen);
  const showToast = useSanctuaryStore((s) => s.showToast);

  const [dragAudioOver, setDragAudioOver] = useState(false);

  // Read personalized shareable URL parameters (?to=...&from=...&wish=...)
  const { sharedTo, sharedFrom, sharedWish } = useMemo(() => {
    const qs = new URLSearchParams(window.location.search);
    return {
      sharedTo: qs.get('to') || '',
      sharedFrom: qs.get('from') || '',
      sharedWish: qs.get('wish') || ''
    };
  }, []);

  useEffect(() => {
    audioEngine.setListener((playing, title, sub, isCustom) => {
      setAudioMeta(playing, title, sub, isCustom);
    });
  }, [setAudioMeta]);

  // Smooth wheel, touch, and keyboard scroll controls driving the 5-world flight spline
  useEffect(() => {
    let touchY = 0;

    const isBlocked = () => {
      const st = useSanctuaryStore.getState();
      return !st.entered || st.composerOpen || st.journalOpen || Boolean(st.activeWish);
    };

    const onWheel = (e: WheelEvent) => {
      if (isBlocked()) return;
      nudgeScroll(e.deltaY * 0.00032);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length) touchY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isBlocked() || !e.touches.length) return;
      const dy = touchY - e.touches[0].clientY;
      touchY = e.touches[0].clientY;
      nudgeScroll(dy * 0.00095);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isBlocked()) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') nudgeScroll(0.065);
      if (e.key === 'ArrowUp' || e.key === 'PageUp') nudgeScroll(-0.065);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [nudgeScroll]);

  const handleBegin = (withMusic: boolean) => {
    setEntered(true);
    if (withMusic) {
      audioEngine.playTrack(0);
    }
    if (sharedTo || sharedWish) {
      setTimeout(() => {
        setActiveWish({
          id: 'shared-card',
          to: sharedTo || 'You',
          from: sharedFrom || 'A Friend',
          message: sharedWish || 'Wishing you a warm, luminous Christmas!'
        });
      }, 650);
    }
  };

  // Drag & Drop ANY Christmas MP3 straight onto the page
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragAudioOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      audioEngine.loadUserAudioFile(file);
      showToast('Live Audio Connected', file.name.replace(/\.[^/.]+$/, ''), 'The aurora, vines, and starlight are now reacting to your track.');
    }
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#02050d]"
      onDragOver={(e) => {
        e.preventDefault();
        setDragAudioOver(true);
      }}
      onDragLeave={() => setDragAudioOver(false)}
      onDrop={handleDrop}
    >
      {/* Fullscreen 3D React Three Fiber World */}
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 48, near: 0.1, far: 300, position: [0, 4.4, 16] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Experience />
      </Canvas>

      {/* Subtle Cinema Vignette */}
      <div className="fixed inset-0 pointer-events-none z-10 cinema-vignette" />

      {/* Whisper-Minimal Corner Mark + Journal Pill */}
      {entered && (
        <header className="fixed top-5 left-5 sm:top-7 sm:left-8 z-20 flex items-center gap-3 pointer-events-none">
          <div className="flex items-center gap-2 cinema-text">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_#fcd34d]" />
            <span className="text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-white/95">
              Solstice
            </span>
            <span className="text-xs text-amber-200/90">· ’26</span>
          </div>

          {unlockedMemories.length > 0 && (
            <button
              type="button"
              onClick={() => setJournalOpen(true)}
              className="pointer-events-auto liquid-pill rounded-full px-3 py-1 text-[11px] font-medium text-amber-100 flex items-center gap-1.5"
            >
              <BookOpen className="w-3 h-3 text-amber-200" />
              <span>{unlockedMemories.length} Collected</span>
            </button>
          )}
        </header>
      )}

      {/* Cinema Story & Minimal Navigation */}
      {entered && (
        <>
          <ChapterOverlay sharedTo={sharedTo} />
          <ChapterSpine />
          <SoundPill />
          <DiscoveryToast />
        </>
      )}

      <AnimatePresence>
        {!entered && (
          <OpeningCurtain sharedTo={sharedTo} sharedFrom={sharedFrom} onBegin={handleBegin} />
        )}
      </AnimatePresence>

      {composerOpen && <WishComposerModal />}
      {activeWish && <WishReaderModal />}
      <AnimatePresence>{journalOpen && <JournalDrawer />}</AnimatePresence>

      {/* Drag-and-drop Christmas MP3 visual overlay */}
      {dragAudioOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md pointer-events-none">
          <div className="liquid-glass rounded-[32px] px-10 py-8 text-center border-amber-300/60">
            <Music className="w-10 h-10 text-amber-200 mx-auto mb-3" />
            <div className="serif-display text-3xl text-white">Drop Your Christmas Song</div>
            <p className="text-sm text-slate-200 mt-1">
              The 3D aurora, crystal tree, and starlight will sync to it live.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
