import { create } from 'zustand';
import { INITIAL_WISHES, WishLanternData, WinterMemory } from '../data/sanctuaryContent';

export interface ToastNotice {
  id: number;
  kicker: string;
  title: string;
  body: string;
}

interface SanctuaryState {
  entered: boolean;
  scrollTarget: number;
  activeChapter: number;
  audioPlaying: boolean;
  trackTitle: string;
  trackSub: string;
  isCustomTrack: boolean;

  // Interactive discovery state
  unlockedMemories: WinterMemory[];
  completedConstellations: string[];
  wishes: WishLanternData[];
  meteorTriggerCount: number;

  // Modals & notifications
  composerOpen: boolean;
  journalOpen: boolean;
  activeWish: WishLanternData | null;
  toast: ToastNotice | null;

  // Actions
  setEntered: (v: boolean) => void;
  setScrollTarget: (v: number) => void;
  nudgeScroll: (delta: number) => void;
  setActiveChapter: (idx: number) => void;
  setAudioMeta: (playing: boolean, title: string, sub: string, isCustom?: boolean) => void;
  unlockMemory: (mem: WinterMemory) => void;
  completeConstellation: (id: string, name: string, lore: string) => void;
  addWish: (wish: WishLanternData) => void;
  triggerMeteorShower: () => void;
  setComposerOpen: (v: boolean) => void;
  setJournalOpen: (v: boolean) => void;
  setActiveWish: (w: WishLanternData | null) => void;
  showToast: (kicker: string, title: string, body: string) => void;
  clearToast: () => void;
}

export const useSanctuaryStore = create<SanctuaryState>((set, get) => ({
  entered: false,
  scrollTarget: 0,
  activeChapter: 0,
  audioPlaying: false,
  trackTitle: 'Silent Night',
  trackSub: 'Choral Sanctuary',
  isCustomTrack: false,

  unlockedMemories: [],
  completedConstellations: [],
  wishes: INITIAL_WISHES,
  meteorTriggerCount: 0,

  composerOpen: false,
  journalOpen: false,
  activeWish: null,
  toast: null,

  setEntered: (v) => set({ entered: v }),
  setScrollTarget: (v) => set({ scrollTarget: Math.max(0, Math.min(1, v)) }),
  nudgeScroll: (delta) =>
    set((s) => ({ scrollTarget: Math.max(0, Math.min(1, s.scrollTarget + delta)) })),
  setActiveChapter: (idx) => set({ activeChapter: idx }),

  setAudioMeta: (playing, title, sub, isCustom = false) =>
    set({ audioPlaying: playing, trackTitle: title, trackSub: sub, isCustomTrack: isCustom }),

  unlockMemory: (mem) => {
    const exists = get().unlockedMemories.some((m) => m.id === mem.id);
    set((s) => ({
      unlockedMemories: exists ? s.unlockedMemories : [...s.unlockedMemories, mem],
      toast: {
        id: Date.now(),
        kicker: exists ? 'Memory Revisited' : `Memory Unlocked (${s.unlockedMemories.length + 1}/12)`,
        title: mem.title,
        body: mem.body
      }
    }));
  },

  completeConstellation: (id, name, lore) => {
    const already = get().completedConstellations.includes(id);
    if (already) return;
    set((s) => ({
      completedConstellations: [...s.completedConstellations, id],
      meteorTriggerCount: s.meteorTriggerCount + 1,
      unlockedMemories: [
        ...s.unlockedMemories,
        { id: `const-${id}`, chapter: 'Observatory', title: name, body: lore }
      ],
      toast: {
        id: Date.now(),
        kicker: 'Constellation Awakened',
        title: name,
        body: lore
      }
    }));
  },

  addWish: (wish) =>
    set((s) => ({
      wishes: [...s.wishes, wish],
      toast: {
        id: Date.now(),
        kicker: 'Lantern Released',
        title: `For ${wish.to}`,
        body: 'Your golden lantern is rising into the starlight sky.'
      }
    })),

  triggerMeteorShower: () => set((s) => ({ meteorTriggerCount: s.meteorTriggerCount + 1 })),
  setComposerOpen: (v) => set({ composerOpen: v }),
  setJournalOpen: (v) => set({ journalOpen: v }),
  setActiveWish: (w) => set({ activeWish: w }),
  showToast: (kicker, title, body) => set({ toast: { id: Date.now(), kicker, title, body } }),
  clearToast: () => set({ toast: null })
}));
