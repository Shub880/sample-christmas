import { useEffect, useState } from 'react';

export interface DeviceProfile {
  isMobile: boolean;
  isTouch: boolean;
  isPortrait: boolean;
  isLowPower: boolean;
}

export function detectDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return { isMobile: false, isTouch: false, isPortrait: false, isLowPower: false };
  }
  const width = window.innerWidth;
  const height = window.innerHeight;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const uaMobile = /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  const isTouch = coarsePointer || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isMobile = width < 768 || (coarsePointer && width < 1024) || uaMobile;
  const isPortrait = height > width;
  const cores = navigator.hardwareConcurrency ?? 8;
  const isLowPower = isMobile || cores <= 4;

  return { isMobile, isTouch, isPortrait, isLowPower };
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => detectDeviceProfile());

  useEffect(() => {
    const update = () => setProfile(detectDeviceProfile());
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return profile;
}
