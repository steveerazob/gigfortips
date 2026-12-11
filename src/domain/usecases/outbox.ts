import type { Gig, NewGigInput } from "@/domain/entities/Gig";
import type { PendingGigFailure } from "@/domain/entities/PendingGig";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import type { GigError } from "@/domain/errors/GigError";
import type { GigOutbox } from "@/domain/repositories/GigOutbox";
import type { GigRepository } from "@/domain/repositories/GigRepository";
import { err, ok, type Result } from "@/domain/result";
import { validateGigDraft, type GigDraft } from "@/domain/rules/gigRules";

export type QueueGigError =
  | { kind: "invalid_input"; issues: FieldIssue[] }
  | { kind: "storage_unavailable" };

export const makeQueueGig =
  (outbox: GigOutbox) =>
  async (
    draft: GigDraft,
    opId: string,
  ): Promise<Result<NewGigInput, QueueGigError>> => {
    const checked = validateGigDraft(draft);
    if (!checked.ok) {
      return err({ kind: "invalid_input", issues: checked.error });
    }
    const saved = await outbox.enqueue(opId, checked.value);
    return saved ? ok(checked.value) : err({ kind: "storage_unavailable" });
  };

export type OutboxStop =
  | "offline"
  | "unavailable"
  | "too_many_requests"
  | "unauthenticated";

export type OutboxSyncResult = {
  posted: { opId: string; gig: Gig }[];
  failed: number;
  remaining: number;
  stoppedBy: OutboxStop | null;
};

function transientStop(error: GigError): OutboxStop | null {
  switch (error.kind) {
    case "offline":
      return "offline";
    case "unavailable":
    case "cancelled":
      return "unavailable";
    case "too_many_requests":
      return "too_many_requests";
    case "unauthenticated":
      return "unauthenticated";
    default:
      return null;
  }
}

function permanentFailure(error: GigError): PendingGigFailure {
  return error.kind === "invalid_input" ? "invalid_input" : "rejected";
}

export const makeSyncGigOutbox =
  (outbox: GigOutbox, repo: GigRepository) =>
  async (): Promise<OutboxSyncResult> => {
    const posted: { opId: string; gig: Gig }[] = [];
    let failed = 0;
    let stoppedBy: OutboxStop | null = null;

    const waiting = (await outbox.list()).filter(
      (item) => item.status === "waiting",
    );

    for (const item of waiting) {
      await outbox.recordAttempt(item.opId);
      const sent = await repo.create(item.input, item.opId);

      if (sent.ok) {
        await outbox.remove(item.opId);
        posted.push({ opId: item.opId, gig: sent.value });
        continue;
      }

      const stop = transientStop(sent.error);
      if (stop) {
        stoppedBy = stop;
        break;
      }

      await outbox.markFailed(item.opId, permanentFailure(sent.error));
      failed += 1;
    }

    const remaining = (await outbox.list()).filter(
      (item) => item.status === "waiting",
    ).length;

    return { posted, failed, remaining, stoppedBy };
  };

export const makeListPendingGigs = (outbox: GigOutbox) =>
  outbox.list.bind(outbox);

export const makeDiscardPendingGig = (outbox: GigOutbox) =>
  outbox.remove.bind(outbox);
