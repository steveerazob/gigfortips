import { randomUUID } from "node:crypto";
import { db } from "../src/db";
import { gigService } from "../src/gigs/gigService";

export function createStudent(name: string): string {
  const id = randomUUID();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, display_name, created_at, email_verified_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, `${id}@student.keiseruniversity.edu`, "x", name, now, now);
  return id;
}

export const validGig = {
  title: "Help me move a couch",
  description: "Saturday morning",
  category: "errands",
  priceCents: 1500,
};

export function postGig(
  ownerId: string,
  input: Record<string, unknown> = validGig,
): string {
  const result = gigService.create(ownerId, randomUUID(), input);
  if (!result.ok) throw new Error(`Could not post the gig: ${result.code}`);
  return result.gig.id;
}

export function acceptedGig(ownerId: string, workerId: string): string {
  const id = postGig(ownerId);
  if (!gigService.accept(workerId, id).ok) throw new Error("accept failed");
  return id;
}

export function completedGig(ownerId: string, workerId: string): string {
  const id = acceptedGig(ownerId, workerId);
  if (!gigService.complete(ownerId, id).ok) throw new Error("complete failed");
  return id;
}

export function acceptedMinutesAgo(gigId: string, minutes: number): void {
  const acceptedAt = new Date(Date.now() - minutes * 60_000).toISOString();
  db.prepare("UPDATE gigs SET accepted_at = ? WHERE id = ?").run(
    acceptedAt,
    gigId,
  );
}
