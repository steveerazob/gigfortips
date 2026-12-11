import type { AppLockPreference } from "@/domain/repositories/AppLockPreference";
import * as SecureStore from "expo-secure-store";

const KEY = "gigfortips.app_lock";

type Stored = { userId: string; enabled: boolean };

function isStored(value: unknown): value is Stored {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Stored).userId === "string" &&
    typeof (value as Stored).enabled === "boolean"
  );
}

export class SecureAppLockPreference implements AppLockPreference {
  async isEnabled(userId: string): Promise<boolean> {
    try {
      const raw = await SecureStore.getItemAsync(KEY);
      if (raw === null) return false;
      const value: unknown = JSON.parse(raw);
      if (!isStored(value)) return true;
      return value.userId === userId && value.enabled;
    } catch {
      return true;
    }
  }

  async setEnabled(userId: string, enabled: boolean): Promise<void> {
    if (!enabled) {
      await SecureStore.deleteItemAsync(KEY);
      return;
    }
    const value: Stored = { userId, enabled: true };
    await SecureStore.setItemAsync(KEY, JSON.stringify(value));
  }

  async clear(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(KEY);
    } catch {}
  }
}
