import { isDeviceConnected } from "@/data/remote/connectivity";
import {
    toCategories,
    toGig,
    toGigPage,
    toStars,
    toSummary,
    toTipGuide,
    type PageResponseDto,
} from "@/data/remote/gigJson";
import {
    request,
    toFieldIssues,
    type HttpError,
} from "@/data/remote/httpClient";
import { ProblemType } from "@/data/remote/problemTypes";
import type {
    CancelReason,
    Gig,
    GigAction,
    GigCategory,
    GigPage,
    MyGigsRole,
    NewGigInput,
    ReleaseReason,
    TipGuide,
} from "@/domain/entities/Gig";
import type { GigSummary } from "@/domain/entities/GigSummary";
import type { GigError } from "@/domain/errors/GigError";
import type { GigRepository } from "@/domain/repositories/GigRepository";
import { err, ok, type Result } from "@/domain/result";

const PAGE_SIZE = 20;

type CategoriesResponseDto = { categories?: unknown };
type TipGuideResponseDto = { tipGuide?: unknown };

export class GigRepositoryImpl implements GigRepository {
  async listFeed(
    params: { category?: string; pageToken?: string | null },
    signal?: AbortSignal,
  ): Promise<Result<GigPage, GigError>> {
    const query = toQuery({
      category: params.category,
      pageToken: params.pageToken,
      pageSize: String(PAGE_SIZE),
    });
    const result = await request<PageResponseDto>(`/gigs${query}`, { signal });
    return this.toPageResult(result);
  }

  async listMine(
    params: { role: MyGigsRole; pageToken?: string | null },
    signal?: AbortSignal,
  ): Promise<Result<GigPage, GigError>> {
    const query = toQuery({
      role: params.role,
      pageToken: params.pageToken,
      pageSize: String(PAGE_SIZE),
    });
    const result = await request<PageResponseDto>(`/me/gigs${query}`, {
      signal,
    });
    return this.toPageResult(result);
  }

  async getSummary(
    signal?: AbortSignal,
  ): Promise<Result<GigSummary, GigError>> {
    const result = await request<unknown>("/me/summary", { signal });
    if (!result.ok) return err(await toGigError(result.error));
    const summary = toSummary(result.value);
    return summary ? ok(summary) : err({ kind: "unexpected" });
  }

  async getById(
    id: string,
    signal?: AbortSignal,
  ): Promise<Result<Gig, GigError>> {
    const result = await request<unknown>(`/gigs/${encodeURIComponent(id)}`, {
      signal,
    });
    return this.toGigResult(result);
  }

  async create(
    input: NewGigInput,
    idempotencyKey: string,
  ): Promise<Result<Gig, GigError>> {
    const result = await request<unknown>("/gigs", {
      method: "POST",
      body: input,
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return this.toGigResult(result);
  }

  async accept(id: string): Promise<Result<Gig, GigError>> {
    return this.runAction(id, "accept");
  }

  async cancel(
    id: string,
    reason?: CancelReason,
  ): Promise<Result<Gig, GigError>> {
    return this.runAction(id, "cancel", reason ? { reason } : undefined);
  }

  async release(
    id: string,
    reason: ReleaseReason,
  ): Promise<Result<Gig, GigError>> {
    return this.runAction(id, "release", { reason });
  }

  async complete(id: string): Promise<Result<Gig, GigError>> {
    return this.runAction(id, "complete");
  }

  async listCategories(
    signal?: AbortSignal,
  ): Promise<Result<GigCategory[], GigError>> {
    const result = await request<CategoriesResponseDto>("/gig-categories", {
      signal,
    });
    if (!result.ok) return err(await toGigError(result.error));

    const categories = toCategories(result.value?.categories);
    return categories ? ok(categories) : err({ kind: "unexpected" });
  }

  async getTipGuide(
    signal?: AbortSignal,
  ): Promise<Result<TipGuide[], GigError>> {
    const result = await request<TipGuideResponseDto>(
      "/gig-categories/tip-guide",
      { signal },
    );
    if (!result.ok) return err(await toGigError(result.error));
    const guide = toTipGuide(result.value?.tipGuide);
    return guide ? ok(guide) : err({ kind: "unexpected" });
  }

  async rate(id: string, stars: number): Promise<Result<number, GigError>> {
    const result = await request<{ stars?: unknown }>(
      `/gigs/${encodeURIComponent(id)}/rating`,
      { method: "PUT", body: { stars } },
    );
    if (!result.ok) return err(await toGigError(result.error));
    const saved = toStars(result.value?.stars);
    return saved !== null ? ok(saved) : err({ kind: "unexpected" });
  }

  private async runAction(
    id: string,
    action: GigAction,
    body?: Record<string, string>,
  ): Promise<Result<Gig, GigError>> {
    const result = await request<unknown>(
      `/gigs/${encodeURIComponent(id)}/${action}`,
      { method: "POST", body },
    );
    return this.toGigResult(result);
  }

  private async toPageResult(
    result: Result<PageResponseDto, HttpError>,
  ): Promise<Result<GigPage, GigError>> {
    if (!result.ok) return err(await toGigError(result.error));
    const page = toGigPage(result.value);
    return page ? ok(page) : err({ kind: "unexpected" });
  }

  private async toGigResult(
    result: Result<unknown, HttpError>,
  ): Promise<Result<Gig, GigError>> {
    if (!result.ok) return err(await toGigError(result.error));
    const gig = toGig(result.value);
    return gig ? ok(gig) : err({ kind: "unexpected" });
  }
}

async function toGigError(error: HttpError): Promise<GigError> {
  switch (error.kind) {
    case "cancelled":
      return { kind: "cancelled" };
    case "offline":
      return (await isDeviceConnected())
        ? { kind: "unavailable" }
        : { kind: "offline" };
    case "timeout":
      return { kind: "unavailable" };
    case "invalid_response":
      return { kind: "unexpected" };
    case "problem":
      return problemToGigError(error);
  }
}

const PROBLEM_TO_GIG_ERROR: Readonly<Record<string, GigError>> = {
  [ProblemType.gigNotFound]: { kind: "not_found" },
  [ProblemType.ownGig]: { kind: "own_gig" },
  [ProblemType.notGigOwner]: { kind: "not_owner" },
  [ProblemType.notGigWorker]: { kind: "not_worker" },
  [ProblemType.gigAlreadyAccepted]: { kind: "already_accepted" },
  [ProblemType.gigAlreadyReleased]: { kind: "already_released" },
  [ProblemType.gigNotInProgress]: { kind: "not_in_progress" },
  [ProblemType.gigNotCompleted]: { kind: "not_completed" },
  [ProblemType.gigAlreadyRated]: { kind: "already_rated" },
  [ProblemType.tooManyRequests]: { kind: "too_many_requests" },
  [ProblemType.authRequired]: { kind: "unauthenticated" },
  [ProblemType.sessionExpired]: { kind: "unauthenticated" },
};

function problemToGigError(
  error: Extract<HttpError, { kind: "problem" }>,
): GigError {
  if (error.status >= 500) return { kind: "unavailable" };
  if (error.type === ProblemType.validation) {
    return { kind: "invalid_input", issues: toFieldIssues(error.errors) };
  }
  return PROBLEM_TO_GIG_ERROR[error.type] ?? { kind: "unexpected" };
}

function toQuery(params: Record<string, string | null | undefined>): string {
  const parts = Object.entries(params)
    .filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && entry[1] !== "",
    )
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    );
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}
