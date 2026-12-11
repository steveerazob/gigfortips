import {
    destroyCacheKey,
    isCacheCryptoAvailable,
} from "@/data/local/cacheCrypto";
import { encryptedCache } from "@/data/local/encryptedCache";
import type { QueryClient } from "@tanstack/react-query";
import {
    persistQueryClient,
    type PersistedClient,
    type Persister,
} from "@tanstack/react-query-persist-client";
import { AppState } from "react-native";

const CACHE_NAME = "query-cache";
const CACHE_VERSION = "6";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const QUIET_MS = 2_000;

function fingerprintOf(client: PersistedClient): string {
  const { queries, mutations } = client.clientState;
  return JSON.stringify({
    q: queries.map((query) => [query.queryHash, query.state.data]),
    m: mutations.map((mutation) => [mutation.mutationKey, mutation.state]),
  });
}

function createEncryptedPersister(): Persister {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: PersistedClient | null = null;
  let lastSaved: string | null = null;

  async function flush(): Promise<void> {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    const client = pending;
    pending = null;
    if (!client) return;

    const fingerprint = fingerprintOf(client);
    if (fingerprint === lastSaved) return;

    try {
      const bytes = await encryptedCache.write(
        CACHE_NAME,
        JSON.stringify(client),
      );
      lastSaved = fingerprint;
      if (__DEV__) {
        console.log(`[cache] saved ${(bytes / 1024).toFixed(1)} KB, encrypted`);
      }
    } catch (error) {
      if (__DEV__) console.warn("[cache] could not persist", error);
    }
  }

  AppState.addEventListener("change", (state) => {
    if (state !== "active") void flush();
  });

  return {
    persistClient(client) {
      pending = client;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void flush(), QUIET_MS);
    },

    async restoreClient() {
      try {
        const raw = await encryptedCache.read(CACHE_NAME);
        if (__DEV__) console.log(`[cache] restore: ${raw ? "found" : "empty"}`);
        if (!raw) return undefined;
        const client = JSON.parse(raw) as PersistedClient;
        lastSaved = fingerprintOf(client);
        return client;
      } catch {
        return undefined;
      }
    },

    async removeClient() {
      pending = null;
      lastSaved = null;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        await encryptedCache.remove(CACHE_NAME);
      } catch {}
    },
  };
}

const persister = createEncryptedPersister();

export function startCachePersistence(
  queryClient: QueryClient,
  userId: string,
): () => void {
  if (!isCacheCryptoAvailable()) {
    if (__DEV__) console.warn("[cache] encryption unavailable: not persisting");
    return () => {};
  }

  const [unsubscribe, restored] = persistQueryClient({
    queryClient,
    persister,
    maxAge: MAX_AGE_MS,
    buster: `${CACHE_VERSION}:${userId}`,
    dehydrateOptions: {
      shouldDehydrateQuery: (query) =>
        query.state.status === "success" && query.queryKey[0] === "gigs",
    },
  });

  void restored.then(() => queryClient.resumePausedMutations());

  return unsubscribe;
}

export async function wipeCachePersistence(): Promise<void> {
  await persister.removeClient();
  try {
    await encryptedCache.clearAll();
  } catch {}
  await destroyCacheKey();
}
