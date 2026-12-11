import { create } from "zustand";

type ToastTone = "success" | "info";

type ToastState = {
  toast: { id: number; message: string; tone: ToastTone } | null;
  show: (message: string, tone?: ToastTone) => void;
  hide: (id: number) => void;
};

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  toast: null,
  show: (message, tone = "success") =>
    set({ toast: { id: nextId++, message, tone } }),
  hide: (id) =>
    set((state) => (state.toast?.id === id ? { toast: null } : state)),
}));
