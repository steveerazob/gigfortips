import { isCacheCryptoAvailable } from "@/data/local/cacheCrypto";
import { encryptedCache } from "@/data/local/encryptedCache";
import type { GigDraftStore } from "@/domain/repositories/GigDraftStore";
import type { GigDraft } from "@/domain/rules/gigRules";

const NAME = "post-draft";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

type Stored = { userId: string; savedAt: string; draft: GigDraft };

function isDraft(value: unknown): value is GigDraft {
  if (typeof value !== "object" || value === null) return false;
  const d = value as Record<string, unknown>;
  return (
    typeof d.title === "string" &&
    typeof d.description === "string" &&
    typeof d.category === "string" &&
    typeof d.price === "string"
  );
}

function isStored(value: unknown): value is Stored {
  if (typeof value !== "object" || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.userId === "string" &&
    typeof s.savedAt === "string" &&
    isDraft(s.draft)
  );
}

export class EncryptedGigDraftStore implements GigDraftStore {
  async load(userId: string): Promise<GigDraft | null> {
    if (!isCacheCryptoAvailable()) return null;
    try {
      const raw = await encryptedCache.read(NAME);
      if (!raw) return null;
      const value: unknown = JSON.parse(raw);
      const expired =
        isStored(value) && Date.now() - Date.parse(value.savedAt) > MAX_AGE_MS;
      if (!isStored(value) || value.userId !== userId || expired) {
        await this.clear();
        return null;
      }
      return value.draft;
    } catch {
      return null;
    }
  }

  async save(userId: string, draft: GigDraft): Promise<void> {
    if (!isCacheCryptoAvailable()) return;
    try {
      const value: Stored = {
        userId,
        savedAt: new Date().toISOString(),
        draft,
      };
      await encryptedCache.write(NAME, JSON.stringify(value));
    } catch {}
  }

  async clear(): Promise<void> {
    try {
      await encryptedCache.remove(NAME);
    } catch {}
  }
}
