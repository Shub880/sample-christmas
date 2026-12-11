import { useEffect, useRef, useState } from 'react';
import { scrollState } from '../store/scrollState';

/**
 * Bespoke Awwwards-style magnetic translucent glass reticle cursor
 * (desktop fine-pointer devices only; zero click interference).
 */
export function AwwwardsCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;
    setEnabled(true);

    let mx = window.innerWidth * 0.5;
    let my = window.innerHeight * 0.5;
    let rx = mx;
    let ry = my;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('button, a, input, [role="button"], [data-cursor="interactive"]')
      );
      setHovering(isInteractive);
    };

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      const stretch = 1 + scrollState.absVelocity * 0.25;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${stretch.toFixed(3)})`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        className={`pointer-events-none fixed top-0 left-0 z-[70] rounded-full border transition-[width,height,border-color,background-color] duration-200 ease-out ${
          hovering
            ? 'w-11 h-11 border-[#ffd98a]/80 bg-[#ffd98a]/10 backdrop-blur-[2px]'
            : 'w-7 h-7 border-white/35 bg-white/[0.03]'
        }`}
        style={{ willChange: 'transform' }}
      />
      <div
        ref={dotRef}
        className={`pointer-events-none fixed top-0 left-0 z-[71] rounded-full transition-[width,height,background-color] duration-150 ${
          hovering ? 'w-1.5 h-1.5 bg-[#ffe099]' : 'w-1.5 h-1.5 bg-white/85'
        }`}
        style={{
          willChange: 'transform',
          boxShadow: hovering ? '0 0 12px rgba(255, 217, 138, 0.9)' : '0 0 8px rgba(175, 224, 255, 0.7)'
        }}
      />
    </>
  );
}
