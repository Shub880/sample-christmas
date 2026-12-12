import { create } from 'zustand';
import {
  AtmosphereMood,
  INITIAL_WISHES,
  Keepsake,
  LANDMARKS,
  WishLantern,
  decodeWishFromHash
} from '../data/valleyData';
import { jumpToProgress } from './scrollState';

export interface CameraRequest {
  pos: [number, number, number];
  target: [number, number, number];
  nonce: number;
}

interface ToastState {
  title: string;
  subtitle?: string;
}

const STORAGE_KEEPSAKES = 'wintervale_v4_keepsakes';
const STORAGE_WISHES = 'wintervale_v4_wishes';

function loadSavedKeepsakes(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEEPSAKES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadSavedWishes(): WishLantern[] {
  const base = [...INITIAL_WISHES];
  try {
    const raw = localStorage.getItem(STORAGE_WISHES);
    if (raw) {
      const parsed: WishLantern[] = JSON.parse(raw);
      base.push(...parsed);
    }
  } catch {
    // ignore
  }
  const shared = decodeWishFromHash();
  if (shared) {
    base.unshift({
      id: 'shared-wish',
      sender: shared.sender,
      recipient: shared.recipient,
      message: shared.message,
      color: '#ffd984',
      origin: [0, 14, -22],
      phase: 0.2,
      speed: 0.24,
      isUser: true
    });
  }
  return base;
}

interface ValleyState {
  entered: boolean;
  setEntered: (v: boolean) => void;

  // Scroll Edit Mode (default) vs Free Roam Mode
  freeRoam: boolean;
  setFreeRoam: (v: boolean) => void;

  activeLandmark: string;
  cameraRequest: CameraRequest | null;
  flyToLandmark: (id: string) => void;
  flyToPoint: (pos: [number, number, number], target: [number, number, number]) => void;
  clearCameraRequest: () => void;

  tourMode: boolean;
  setTourMode: (v: boolean) => void;

  photoMode: boolean;
  setPhotoMode: (v: boolean) => void;

  mood: AtmosphereMood;
  setMood: (m: AtmosphereMood) => void;
  snowIntensity: number;
  setSnowIntensity: (v: number) => void;
  auroraIntensity: number;
  setAuroraIntensity: (v: number) => void;

  treePulseTime: number;
  triggerTreePulse: () => void;
  fireStokeTime: number;
  triggerFireStoke: () => void;

  discoveredIds: string[];
  activeKeepsake: Keepsake | null;
  openKeepsake: (k: Keepsake) => void;
  closeKeepsake: () => void;

  wishes: WishLantern[];
  activeWish: WishLantern | null;
  openWish: (w: WishLantern) => void;
  closeWish: () => void;
  addWish: (sender: string, recipient: string, message: string) => WishLantern;

  composerOpen: boolean;
  setComposerOpen: (v: boolean) => void;
  journalOpen: boolean;
  setJournalOpen: (v: boolean) => void;
  atmosphereOpen: boolean;
  setAtmosphereOpen: (v: boolean) => void;
  shareOpen: boolean;
  setShareOpen: (v: boolean) => void;

  toast: ToastState | null;
  showToast: (title: string, subtitle?: string) => void;
}

let toastTimer: number | null = null;

export const useValleyStore = create<ValleyState>((set, get) => ({
  entered: false,
  setEntered: (v) => set({ entered: v }),

  freeRoam: false,
  setFreeRoam: (v) => set({ freeRoam: v, tourMode: false }),

  activeLandmark: 'plaza',
  cameraRequest: null,
  flyToLandmark: (id) => {
    const lm = LANDMARKS.find((l) => l.id === id);
    if (!lm) return;
    set({
      freeRoam: true,
      activeLandmark: id,
      tourMode: false,
      cameraRequest: { pos: lm.cameraPos, target: lm.target, nonce: Date.now() }
    });
  },
  flyToPoint: (pos, target) => {
    set({
      freeRoam: true,
      tourMode: false,
      cameraRequest: { pos, target, nonce: Date.now() }
    });
  },
  clearCameraRequest: () => set({ cameraRequest: null }),

  tourMode: false,
  setTourMode: (v) => set({ tourMode: v, cameraRequest: null }),

  photoMode: false,
  setPhotoMode: (v) => set({ photoMode: v }),

  mood: 'aurora',
  setMood: (mood) => set({ mood }),
  snowIntensity: 0.9,
  setSnowIntensity: (snowIntensity) => set({ snowIntensity }),
  auroraIntensity: 1.05,
  setAuroraIntensity: (auroraIntensity) => set({ auroraIntensity }),

  treePulseTime: 0,
  triggerTreePulse: () => set({ treePulseTime: performance.now() }),
  fireStokeTime: 0,
  triggerFireStoke: () => set({ fireStokeTime: performance.now() }),

  discoveredIds: loadSavedKeepsakes(),
  activeKeepsake: null,
  openKeepsake: (k) => {
    const prev = get().discoveredIds;
    const isNew = !prev.includes(k.id);
    const next = isNew ? [...prev, k.id] : prev;
    if (isNew) {
      try {
        localStorage.setItem(STORAGE_KEEPSAKES, JSON.stringify(next));
      } catch {
        // ignore
      }
      get().showToast(`Found: ${k.title}`, `${next.length} / 16 keepsakes collected`);
    }
    set({ discoveredIds: next, activeKeepsake: k, activeWish: null });
  },
  closeKeepsake: () => set({ activeKeepsake: null }),

  wishes: loadSavedWishes(),
  activeWish: null,
  openWish: (w) => set({ activeWish: w, activeKeepsake: null }),
  closeWish: () => set({ activeWish: null }),
  addWish: (sender, recipient, message) => {
    const newWish: WishLantern = {
      id: `user-${Date.now()}`,
      sender: sender.trim() || 'A Friend',
      recipient: recipient.trim() || 'You',
      message: message.trim(),
      color: '#ffd27a',
      origin: [(Math.random() - 0.5) * 14, 15.5, -46 + (Math.random() - 0.5) * 8],
      phase: Math.random() * Math.PI * 2,
      speed: 0.28 + Math.random() * 0.1,
      isUser: true
    };
    const next = [newWish, ...get().wishes];
    try {
      const userOnly = next.filter((w) => w.isUser && w.id !== 'shared-wish');
      localStorage.setItem(STORAGE_WISHES, JSON.stringify(userOnly));
    } catch {
      // ignore
    }
    set({ wishes: next, composerOpen: false });
    jumpToProgress(0.81);
    get().showToast('Wish Lantern Released', 'Rising into the Sky of Wishes');
    return newWish;
  },

  composerOpen: false,
  setComposerOpen: (v) =>
    set({ composerOpen: v, journalOpen: false, atmosphereOpen: false, shareOpen: false }),
  journalOpen: false,
  setJournalOpen: (v) =>
    set({ journalOpen: v, composerOpen: false, atmosphereOpen: false, shareOpen: false }),
  atmosphereOpen: false,
  setAtmosphereOpen: (v) =>
    set({ atmosphereOpen: v, composerOpen: false, journalOpen: false, shareOpen: false }),
  shareOpen: false,
  setShareOpen: (v) =>
    set({ shareOpen: v, composerOpen: false, journalOpen: false, atmosphereOpen: false }),

  toast: null,
  showToast: (title, subtitle) => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toast: { title, subtitle } });
    toastTimer = window.setTimeout(() => {
      set({ toast: null });
    }, 3600);
  }
}));
