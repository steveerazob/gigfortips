import * as SecureStore from "expo-secure-store";

const SESSION_KEY = "gigfortips.session";
const LEGACY_TOKEN_KEY = "gigfortips.session_token";

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export type StoredSession = { accessToken: string; refreshToken: string };

let cached: StoredSession | null | undefined;

function parse(raw: string | null): StoredSession | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const v = value as Record<string, unknown>;
    if (
      typeof v.accessToken !== "string" ||
      typeof v.refreshToken !== "string"
    ) {
      return null;
    }
    return { accessToken: v.accessToken, refreshToken: v.refreshToken };
  } catch {
    return null;
  }
}

export const tokenStorage = {
  async get(): Promise<StoredSession | null> {
    if (cached !== undefined) return cached;
    try {
      cached = parse(await SecureStore.getItemAsync(SESSION_KEY, OPTIONS));
      return cached;
    } catch {
      return null;
    }
  },

  async save(session: StoredSession): Promise<boolean> {
    try {
      await SecureStore.setItemAsync(
        SESSION_KEY,
        JSON.stringify(session),
        OPTIONS,
      );
      cached = session;
      return true;
    } catch {
      return false;
    }
  },

  async clear(): Promise<void> {
    cached = null;
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY, OPTIONS);
      await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY, OPTIONS);
    } catch {}
  },
};
