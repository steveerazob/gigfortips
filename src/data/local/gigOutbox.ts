import type { NewGigInput } from "@/domain/entities/Gig";
import type {
    PendingGig,
    PendingGigFailure,
    PendingGigStatus,
} from "@/domain/entities/PendingGig";
import type { GigOutbox } from "@/domain/repositories/GigOutbox";
import { open, seal } from "./cacheCrypto";
import { getLocalDb } from "./database";

const KIND_CREATE_GIG = "create_gig";

type OutboxRow = {
  op_id: string;
  nonce: Uint8Array;
  payload: Uint8Array;
  status: PendingGigStatus;
  last_error: string | null;
  created_at: string;
};

function toInput(json: string): NewGigInput | null {
  try {
    const value: unknown = JSON.parse(json);
    if (typeof value !== "object" || value === null) return null;
    const v = value as Record<string, unknown>;
    if (
      typeof v.title !== "string" ||
      typeof v.description !== "string" ||
      typeof v.category !== "string" ||
      typeof v.priceCents !== "number"
    ) {
      return null;
    }
    return {
      title: v.title,
      description: v.description,
      category: v.category,
      priceCents: v.priceCents,
    };
  } catch {
    return null;
  }
}

function toFailure(value: string | null): PendingGigFailure | null {
  return value === "invalid_input" || value === "rejected" ? value : null;
}

export class GigOutboxImpl implements GigOutbox {
  async enqueue(opId: string, input: NewGigInput): Promise<boolean> {
    try {
      const { nonce, ciphertext } = await seal(JSON.stringify(input));
      await getLocalDb().runAsync(
        `INSERT OR IGNORE INTO outbox
           (op_id, kind, nonce, payload, status, attempts, created_at)
         VALUES (?, ?, ?, ?, 'waiting', 0, ?)`,
        [opId, KIND_CREATE_GIG, nonce, ciphertext, new Date().toISOString()],
      );
      return true;
    } catch (error) {
      if (__DEV__) console.warn("[outbox] could not save", error);
      return false;
    }
  }

  async list(): Promise<PendingGig[]> {
    try {
      const rows = await getLocalDb().getAllAsync<OutboxRow>(
        `SELECT op_id, nonce, payload, status, last_error, created_at
         FROM outbox WHERE kind = ?
         ORDER BY created_at, op_id`,
        [KIND_CREATE_GIG],
      );

      const items: PendingGig[] = [];
      for (const row of rows) {
        const json = await open({
          nonce: new Uint8Array(row.nonce),
          ciphertext: new Uint8Array(row.payload),
        });
        const input = json ? toInput(json) : null;
        if (!input) {
          await this.remove(row.op_id);
          continue;
        }
        items.push({
          opId: row.op_id,
          input,
          status: row.status,
          failure: toFailure(row.last_error),
          createdAt: row.created_at,
        });
      }
      return items;
    } catch (error) {
      if (__DEV__) console.warn("[outbox] could not read", error);
      return [];
    }
  }

  async remove(opId: string): Promise<void> {
    try {
      await getLocalDb().runAsync("DELETE FROM outbox WHERE op_id = ?", [opId]);
    } catch {}
  }

  async markFailed(opId: string, failure: PendingGigFailure): Promise<void> {
    try {
      await getLocalDb().runAsync(
        "UPDATE outbox SET status = 'failed', last_error = ? WHERE op_id = ?",
        [failure, opId],
      );
    } catch {}
  }

  async recordAttempt(opId: string): Promise<void> {
    try {
      await getLocalDb().runAsync(
        "UPDATE outbox SET attempts = attempts + 1 WHERE op_id = ?",
        [opId],
      );
    } catch {}
  }

  async clear(): Promise<void> {
    try {
      await getLocalDb().runAsync("DELETE FROM outbox");
    } catch {}
  }
}
