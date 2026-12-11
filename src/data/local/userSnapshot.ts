import type { User } from "@/domain/entities/User";
import * as SecureStore from "expo-secure-store";

const USER_KEY = "gigfortips.user";
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

function parse(raw: string | null): User | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const v = value as Record<string, unknown>;
    if (
      typeof v.id !== "string" ||
      typeof v.email !== "string" ||
      typeof v.displayName !== "string" ||
      typeof v.createdAt !== "string"
    ) {
      return null;
    }
    return {
      id: v.id,
      email: v.email,
      displayName: v.displayName,
      createdAt: v.createdAt,
    };
  } catch {
    return null;
  }
}

export const userSnapshot = {
  async save(user: User): Promise<void> {
    try {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user), OPTIONS);
    } catch {}
  },

  async load(): Promise<User | null> {
    try {
      return parse(await SecureStore.getItemAsync(USER_KEY, OPTIONS));
    } catch {
      return null;
    }
  },

  async clear(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(USER_KEY, OPTIONS);
    } catch {}
  },
};
