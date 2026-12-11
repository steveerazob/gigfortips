/// <reference types="node" />
import { makeQueueGig, makeSyncGigOutbox } from "@/domain/usecases/outbox";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MemoryOutbox, scriptedRepo, validDraft } from "./fakes";

async function outboxWith(...opIds: string[]) {
  const outbox = new MemoryOutbox();
  const queue = makeQueueGig(outbox);
  for (const opId of opIds) {
    const queued = await queue({ ...validDraft, title: `Gig ${opId}` }, opId);
    assert.ok(queued.ok, `could not queue ${opId}`);
  }
  return outbox;
}

const states = (outbox: MemoryOutbox) =>
  outbox.items.map((item) => `${item.opId}:${item.status}`);

describe("queueing a gig on the phone", () => {
  it("never queues an invalid gig (the server would refuse it forever)", async () => {
    const outbox = new MemoryOutbox();
    const queued = await makeQueueGig(outbox)(
      { ...validDraft, price: "0.50" },
      "a",
    );
    assert.ok(!queued.ok && queued.error.kind === "invalid_input");
    assert.equal(outbox.items.length, 0);
  });

  it("says so when the phone cannot store it", async () => {
    const outbox = new MemoryOutbox();
    outbox.failsToSave = true;
    const queued = await makeQueueGig(outbox)(validDraft, "a");
    assert.deepEqual(queued, {
      ok: false,
      error: { kind: "storage_unavailable" },
    });
  });
});

describe("sending the queue when the network comes back", () => {
  it("waiting → sent: posts all of them, oldest first, and removes them", async () => {
    const outbox = await outboxWith("a", "b", "c");
    const { repo, sent } = scriptedRepo(["ok", "ok", "ok"]);

    const result = await makeSyncGigOutbox(outbox, repo)();

    assert.deepEqual(sent, ["a", "b", "c"]);
    assert.deepEqual(
      result.posted.map((p) => p.opId),
      ["a", "b", "c"],
    );
    assert.equal(result.remaining, 0);
    assert.equal(result.stoppedBy, null);
    assert.deepEqual(states(outbox), []);
  });

  it("waiting → waiting: the signal drops halfway, nothing is lost and the order stays", async () => {
    const outbox = await outboxWith("a", "b", "c");
    const { repo, sent } = scriptedRepo(["ok", "offline"]);

    const result = await makeSyncGigOutbox(outbox, repo)();

    assert.deepEqual(sent, ["a", "b"]);
    assert.equal(result.stoppedBy, "offline");
    assert.equal(result.remaining, 2);
    assert.deepEqual(states(outbox), ["b:waiting", "c:waiting"]);
  });

  it("treats every passing problem the same way: stop and keep everything", async () => {
    const passing = [
      ["offline", "offline"],
      ["unavailable", "unavailable"],
      ["cancelled", "unavailable"],
      ["too_many_requests", "too_many_requests"],
      ["unauthenticated", "unauthenticated"],
    ] as const;
    for (const [answer, stoppedBy] of passing) {
      const outbox = await outboxWith("a");
      const { repo } = scriptedRepo([answer]);
      const result = await makeSyncGigOutbox(outbox, repo)();
      assert.equal(result.stoppedBy, stoppedBy, answer);
      assert.deepEqual(states(outbox), ["a:waiting"], answer);
    }
  });

  it("waiting → failed: a permanent refusal is set aside and the rest still go out", async () => {
    const outbox = await outboxWith("a", "b");
    const { repo, sent } = scriptedRepo(["invalid_input", "ok"]);

    const result = await makeSyncGigOutbox(outbox, repo)();

    assert.deepEqual(sent, ["a", "b"]);
    assert.equal(result.failed, 1);
    assert.deepEqual(states(outbox), ["a:failed"]);
    assert.equal(outbox.items[0]?.failure, "invalid_input");
  });

  it("does not send a failed gig again by itself", async () => {
    const outbox = await outboxWith("a");
    await makeSyncGigOutbox(outbox, scriptedRepo(["not_found"]).repo)();
    assert.deepEqual(states(outbox), ["a:failed"]);
    assert.equal(outbox.items[0]?.failure, "rejected");

    const second = scriptedRepo(["ok"]);
    await makeSyncGigOutbox(outbox, second.repo)();
    assert.deepEqual(second.sent, []);
  });

  it("retries with the same Idempotency-Key, so a lost answer cannot post it twice", async () => {
    const outbox = await outboxWith("a");
    const first = scriptedRepo(["unavailable"]);
    await makeSyncGigOutbox(outbox, first.repo)();
    const second = scriptedRepo(["ok"]);
    await makeSyncGigOutbox(outbox, second.repo)();

    assert.deepEqual([...first.sent, ...second.sent], ["a", "a"]);
    assert.equal(outbox.attempts.get("a"), 2);
    assert.deepEqual(states(outbox), []);
  });
});
