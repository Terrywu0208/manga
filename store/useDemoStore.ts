import { create } from 'zustand';

export type Stage = 'LOCK' | 'REEL' | 'ALCHEMY' | 'DROP' | 'READER';

interface DemoState {
  stage: Stage;
  videoUrl: string;
  videoTitle: string;
  setStage: (stage: Stage) => void;
  setVideoUrl: (url: string) => void;
  setVideoTitle: (title: string) => void;
  reset: () => void;
}

export const useDemoStore = create<DemoState>((set) => ({
  stage: 'LOCK',
  videoUrl: '',
  videoTitle: 'CYBERPUNK MANGA DEMO',
  setStage: (stage) => set({ stage }),
  setVideoUrl: (url) => set({ videoUrl: url }),
  setVideoTitle: (title) => set({ videoTitle: title }),
  reset: () => set({ stage: 'LOCK', videoUrl: '' }),
}));
