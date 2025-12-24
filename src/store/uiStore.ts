import { create } from 'zustand';

export type ViewMode = 'document' | 'both' | 'canvas';

interface UIStore {
    viewMode: ViewMode;
    isAISidebarOpen: boolean;
    setViewMode: (mode: ViewMode) => void;
    toggleAISidebar: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
    viewMode: 'both',
    isAISidebarOpen: false,
    setViewMode: (mode) => set({ viewMode: mode }),
    toggleAISidebar: () => set((state) => ({ isAISidebarOpen: !state.isAISidebarOpen })),
}));
