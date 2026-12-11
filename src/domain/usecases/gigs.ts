import type {
    CancelReason,
    Gig,
    ReleaseReason,
} from "@/domain/entities/Gig";
import type { GigError } from "@/domain/errors/GigError";
import type { GigRepository } from "@/domain/repositories/GigRepository";
import { err, type Result } from "@/domain/result";
import { isCancelReason, isReleaseReason } from "@/domain/rules/backOutRules";
import { validateGigDraft, type GigDraft } from "@/domain/rules/gigRules";

export const makeListFeed = (repo: GigRepository) => repo.listFeed.bind(repo);

export const makeListMyGigs = (repo: GigRepository) => repo.listMine.bind(repo);

export const makeGetGigSummary = (repo: GigRepository) =>
  repo.getSummary.bind(repo);

export const makeGetGig = (repo: GigRepository) => repo.getById.bind(repo);

export const makeListCategories = (repo: GigRepository) =>
  repo.listCategories.bind(repo);

export const makeGetTipGuide = (repo: GigRepository) =>
  repo.getTipGuide.bind(repo);

export const makeCreateGig =
  (repo: GigRepository) =>
  async (
    draft: GigDraft,
    idempotencyKey: string,
  ): Promise<Result<Gig, GigError>> => {
    const checked = validateGigDraft(draft);
    if (!checked.ok)
      return err({ kind: "invalid_input", issues: checked.error });
    return repo.create(checked.value, idempotencyKey);
  };

export const makeAcceptGig = (repo: GigRepository) => repo.accept.bind(repo);

const reasonIssue = (message: string): Result<never, GigError> =>
  err({ kind: "invalid_input", issues: [{ field: "reason", message }] });

export const makeCancelGig =
  (repo: GigRepository) =>
  async (id: string, reason?: CancelReason): Promise<Result<Gig, GigError>> => {
    if (reason !== undefined && !isCancelReason(reason)) {
      return reasonIssue("Choose why you're cancelling this gig.");
    }
    return repo.cancel(id, reason);
  };

export const makeReleaseGig =
  (repo: GigRepository) =>
  async (id: string, reason: ReleaseReason): Promise<Result<Gig, GigError>> => {
    if (!isReleaseReason(reason)) {
      return reasonIssue("Choose why you're releasing this gig.");
    }
    return repo.release(id, reason);
  };

export const makeCompleteGig = (repo: GigRepository) =>
  repo.complete.bind(repo);

export const makeRateGig =
  (repo: GigRepository) =>
  async (id: string, stars: number): Promise<Result<number, GigError>> => {
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
      return err({
        kind: "invalid_input",
        issues: [{ field: "stars", message: "Choose from 1 to 5 stars." }],
      });
    }
    return repo.rate(id, stars);
  };
