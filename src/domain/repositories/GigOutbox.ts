import type { NewGigInput } from "@/domain/entities/Gig";
import type {
    PendingGig,
    PendingGigFailure,
} from "@/domain/entities/PendingGig";

export interface GigOutbox {
  enqueue(opId: string, input: NewGigInput): Promise<boolean>;

  list(): Promise<PendingGig[]>;

  remove(opId: string): Promise<void>;

  markFailed(opId: string, failure: PendingGigFailure): Promise<void>;

  recordAttempt(opId: string): Promise<void>;

  clear(): Promise<void>;
}
