import type { Gig, NewGigInput } from "@/domain/entities/Gig";
import type {
    PendingGig,
    PendingGigFailure,
} from "@/domain/entities/PendingGig";
import type { GigError } from "@/domain/errors/GigError";
import type { GigOutbox } from "@/domain/repositories/GigOutbox";
import type { GigRepository } from "@/domain/repositories/GigRepository";
import { err, ok, type Result } from "@/domain/result";

export const validDraft = {
  title: "Help me move a couch",
  description: "Saturday morning, 2nd floor, no elevator.",
  category: "errands",
  price: "15",
};

export function aGig(input: NewGigInput, id: string): Gig {
  return {
    id,
    ...input,
    status: "open",
    version: 1,
    createdAt: "2026-12-08T10:00:00.000Z",
    updatedAt: "2026-12-08T10:00:00.000Z",
    acceptedAt: null,
    completedAt: null,
    cancelledAt: null,
    cancelReason: null,
    ownerId: "me",
    ownerName: "Armand",
    ownerAvatar: null,
    isMine: true,
    workerId: null,
    workerName: null,
    workerAvatar: null,
    contact: null,
    myRating: null,
    lastRelease: null,
    allowedActions: ["cancel"],
  };
}

export class MemoryOutbox implements GigOutbox {
  items: PendingGig[] = [];
  attempts = new Map<string, number>();
  failsToSave = false;

  async enqueue(opId: string, input: NewGigInput): Promise<boolean> {
    if (this.failsToSave) return false;
    if (this.items.some((item) => item.opId === opId)) return true;
    this.items.push({
      opId,
      input,
      status: "waiting",
      failure: null,
      createdAt: new Date(this.items.length).toISOString(),
    });
    return true;
  }

  async list(): Promise<PendingGig[]> {
    return this.items.map((item) => ({ ...item }));
  }

  async remove(opId: string): Promise<void> {
    this.items = this.items.filter((item) => item.opId !== opId);
  }

  async markFailed(opId: string, failure: PendingGigFailure): Promise<void> {
    this.items = this.items.map((item) =>
      item.opId === opId ? { ...item, status: "failed", failure } : item,
    );
  }

  async recordAttempt(opId: string): Promise<void> {
    this.attempts.set(opId, (this.attempts.get(opId) ?? 0) + 1);
  }

  async clear(): Promise<void> {
    this.items = [];
  }
}

export type ScriptedAnswer = "ok" | GigError["kind"];

export function scriptedRepo(answers: ScriptedAnswer[]) {
  const sent: string[] = [];
  const create = async (
    input: NewGigInput,
    idempotencyKey: string,
  ): Promise<Result<Gig, GigError>> => {
    sent.push(idempotencyKey);
    const answer = answers.shift() ?? "unexpected";
    if (answer === "ok") return ok(aGig(input, `gig-${idempotencyKey}`));
    if (answer === "invalid_input") return err({ kind: answer, issues: [] });
    return err({ kind: answer } as GigError);
  };
  return { repo: { create } as unknown as GigRepository, sent };
}

export function untouchable<T extends object>(name: string): T {
  return new Proxy({} as T, {
    get: (_target, method) => () => {
      throw new Error(`${name}.${String(method)} should not have been called`);
    },
  });
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomText(
  random: () => number,
  alphabet: string,
  max: number,
) {
  const length = Math.floor(random() * (max + 1));
  let text = "";
  for (let i = 0; i < length; i += 1) {
    text += alphabet[Math.floor(random() * alphabet.length)];
  }
  return text;
}
