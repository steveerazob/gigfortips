import { create } from "zustand";

export type PendingVerification = {
  email: string;
  password: string;
  resendAfterSeconds: number;
};

type PendingVerificationState = {
  pending: PendingVerification | null;
  start: (pending: PendingVerification) => void;
  clear: () => void;
};

export const usePendingVerificationStore = create<PendingVerificationState>(
  (set) => ({
    pending: null,
    start: (pending) => set({ pending }),
    clear: () => set({ pending: null }),
  }),
);
