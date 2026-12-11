import { create } from "zustand";

type AppLockState = {
  enabled: boolean;
  locked: boolean;
  load: (enabled: boolean, locked: boolean) => void;
  setEnabled: (enabled: boolean) => void;
  lock: () => void;
  unlock: () => void;
  reset: () => void;
};

export const useAppLockStore = create<AppLockState>((set) => ({
  enabled: false,
  locked: false,
  load: (enabled, locked) => set({ enabled, locked }),
  setEnabled: (enabled) =>
    set(enabled ? { enabled } : { enabled, locked: false }),
  // Solo se bloquea si el usuario lo activó.
  lock: () => set((state) => (state.enabled ? { locked: true } : state)),
  unlock: () => set({ locked: false }),
  reset: () => set({ enabled: false, locked: false }),
}));
