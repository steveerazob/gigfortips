import type { OutboxSyncResult } from "@/domain/usecases/outbox";
import { container } from "./container";

type Listener = (result: OutboxSyncResult) => void;

const listeners = new Set<Listener>();
let running: Promise<OutboxSyncResult> | null = null;
let queued: Promise<OutboxSyncResult> | null = null;

async function runOnce(): Promise<OutboxSyncResult> {
  const result = await container.outbox.sync();
  if (__DEV__) {
    console.log(
      `[outbox] posted ${result.posted.length}, failed ${result.failed}, ` +
        `waiting ${result.remaining}, stopped by ${result.stoppedBy ?? "nothing"}`,
    );
  }
  listeners.forEach((listener) => listener(result));
  return result;
}

export function syncOutbox(): Promise<OutboxSyncResult> {
  if (!running) {
    running = runOnce().finally(() => {
      running = null;
    });
    return running;
  }

  if (!queued) {
    queued = running
      .catch(() => undefined)
      .then(() => {
        queued = null;
        return syncOutbox();
      });
  }
  return queued;
}

export function onOutboxSynced(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
