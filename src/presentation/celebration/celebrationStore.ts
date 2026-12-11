import type { Gig } from "@/domain/entities/Gig";
import { create } from "zustand";

export type CelebrationKind = "accepted" | "completed";

export type Celebration = {
  id: number;
  kind: CelebrationKind;
  gig: Gig;
  action?: { label: string; run: () => void };
  rating?: { rateeName: string; onRate: (stars: number) => Promise<boolean> };
};

type CelebrationState = {
  current: Celebration | null;
  celebrate: (moment: Omit<Celebration, "id">) => void;
  dismiss: () => void;
};

let nextId = 1;

export const useCelebrationStore = create<CelebrationState>((set) => ({
  current: null,
  celebrate: (moment) => set({ current: { ...moment, id: nextId++ } }),
  dismiss: () => set({ current: null }),
}));
