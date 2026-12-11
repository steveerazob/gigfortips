import type {
    CancelReason,
    Gig,
    GigCategory,
    GigPage,
    MyGigsRole,
    NewGigInput,
    ReleaseReason,
    TipGuide,
} from "@/domain/entities/Gig";
import type { GigSummary } from "@/domain/entities/GigSummary";
import type { GigError } from "@/domain/errors/GigError";
import type { Result } from "@/domain/result";

export interface GigRepository {
  listFeed(
    params: { category?: string; pageToken?: string | null },
    signal?: AbortSignal,
  ): Promise<Result<GigPage, GigError>>;

  listMine(
    params: { role: MyGigsRole; pageToken?: string | null },
    signal?: AbortSignal,
  ): Promise<Result<GigPage, GigError>>;

  getSummary(signal?: AbortSignal): Promise<Result<GigSummary, GigError>>;

  getById(id: string, signal?: AbortSignal): Promise<Result<Gig, GigError>>;

  create(
    input: NewGigInput,
    idempotencyKey: string,
  ): Promise<Result<Gig, GigError>>;

  accept(id: string): Promise<Result<Gig, GigError>>;

  cancel(id: string, reason?: CancelReason): Promise<Result<Gig, GigError>>;

  release(id: string, reason: ReleaseReason): Promise<Result<Gig, GigError>>;

  complete(id: string): Promise<Result<Gig, GigError>>;

  rate(id: string, stars: number): Promise<Result<number, GigError>>;

  listCategories(
    signal?: AbortSignal,
  ): Promise<Result<GigCategory[], GigError>>;

  getTipGuide(signal?: AbortSignal): Promise<Result<TipGuide[], GigError>>;
}
