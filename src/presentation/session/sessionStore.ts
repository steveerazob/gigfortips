import { container } from "@/composition/container";
import type { User } from "@/domain/entities/User";
import { create } from "zustand";

export type Session =
  | { status: "checking" }
  | { status: "signedOut"; reason?: "expired" }
  | { status: "signedIn"; user: User }
  | { status: "unavailable" };

type SessionStore = {
  session: Session;
  restore: () => Promise<void>;
  signIn: (user: User) => void;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
  expire: () => void;
  watchExpiry: () => () => void;
};

export const useSessionStore = create<SessionStore>((set, get) => ({
  session: { status: "checking" },

  async restore() {
    const result = await container.auth.restoreSession();
    if (!result.ok) {
      set({ session: { status: "unavailable" } });
      return;
    }
    set({
      session: result.value
        ? { status: "signedIn", user: result.value }
        : { status: "signedOut" },
    });
  },

  signIn(user) {
    set({ session: { status: "signedIn", user } });
  },

  async refreshUser() {
    if (get().session.status !== "signedIn") return;
    const result = await container.auth.restoreSession();
    if (result.ok && result.value) {
      set({ session: { status: "signedIn", user: result.value } });
    }
  },

  async signOut() {
    await container.auth.logout();
    set({ session: { status: "signedOut" } });
  },

  expire() {
    set({ session: { status: "signedOut", reason: "expired" } });
  },

  watchExpiry() {
    return container.auth.watchSessionExpiry(() => get().expire());
  },
}));
