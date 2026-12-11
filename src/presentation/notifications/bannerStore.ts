import { create } from "zustand";

export type Banner = {
  id: number;
  title: string;
  body: string;
  gigId: string;
};

type BannerState = {
  banner: Banner | null;
  show: (banner: Omit<Banner, "id">) => void;
  hide: (id: number) => void;
};

let nextId = 1;

export const useBannerStore = create<BannerState>((set) => ({
  banner: null,
  show: (banner) => set({ banner: { ...banner, id: nextId++ } }),
  hide: (id) =>
    set((state) => (state.banner?.id === id ? { banner: null } : state)),
}));
