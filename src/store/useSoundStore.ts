import { create } from "zustand";
import type { SoundState, ListenerPosition } from "@/types";
import { soundSources } from "@/data/soundSources";

interface SoundStore {
  listenerPosition: ListenerPosition;
  soundStates: Record<string, SoundState>;
  masterVolume: number;
  hoveredSoundId: string | null;
  setListenerPosition: (pos: ListenerPosition) => void;
  toggleSound: (id: string) => void;
  setSoundVolume: (id: string, volume: number) => void;
  setMasterVolume: (volume: number) => void;
  setSoundGain: (id: string, gain: number) => void;
  setHoveredSoundId: (id: string | null) => void;
  stopAllSounds: () => void;
}

const initialSoundStates = soundSources.reduce(
  (acc, source) => {
    acc[source.id] = {
      isPlaying: false,
      volume: 0.7,
      currentGain: 0,
    };
    return acc;
  },
  {} as Record<string, SoundState>,
);

export const useSoundStore = create<SoundStore>((set) => ({
  listenerPosition: { x: 50, y: 50 },
  soundStates: initialSoundStates,
  masterVolume: 0.8,
  hoveredSoundId: null,

  setListenerPosition: (pos) => set({ listenerPosition: pos }),

  toggleSound: (id) =>
    set((state) => ({
      soundStates: {
        ...state.soundStates,
        [id]: {
          ...state.soundStates[id],
          isPlaying: !state.soundStates[id].isPlaying,
        },
      },
    })),

  setSoundVolume: (id, volume) =>
    set((state) => ({
      soundStates: {
        ...state.soundStates,
        [id]: {
          ...state.soundStates[id],
          volume: Math.max(0, Math.min(1, volume)),
        },
      },
    })),

  setMasterVolume: (volume) =>
    set({ masterVolume: Math.max(0, Math.min(1, volume)) }),

  setSoundGain: (id, gain) =>
    set((state) => ({
      soundStates: {
        ...state.soundStates,
        [id]: {
          ...state.soundStates[id],
          currentGain: gain,
        },
      },
    })),

  setHoveredSoundId: (id) => set({ hoveredSoundId: id }),

  stopAllSounds: () =>
    set((state) => {
      const newStates = { ...state.soundStates };
      Object.keys(newStates).forEach((id) => {
        newStates[id] = { ...newStates[id], isPlaying: false };
      });
      return { soundStates: newStates };
    }),
}));
