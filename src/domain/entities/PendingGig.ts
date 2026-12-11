import type { NewGigInput } from "./Gig";

export type PendingGigStatus = "waiting" | "failed";

export type PendingGigFailure = "invalid_input" | "rejected";

export type PendingGig = {
  opId: string;
  input: NewGigInput;
  status: PendingGigStatus;
  failure: PendingGigFailure | null;
  createdAt: string;
};
