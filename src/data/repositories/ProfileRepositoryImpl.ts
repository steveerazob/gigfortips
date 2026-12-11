import { isDeviceConnected } from "@/data/remote/connectivity";
import {
    request,
    toFieldIssues,
    type HttpError,
} from "@/data/remote/httpClient";
import { isCount, isObject } from "@/data/remote/json";
import { ProblemType } from "@/data/remote/problemTypes";
import { toAvatarChoice } from "@/domain/entities/Avatar";
import {
    STUDENT_YEARS,
    type Affiliation,
    type ProfileDetails,
    type PublicProfile,
    type Reputation,
    type StudentYear,
} from "@/domain/entities/Profile";
import type { ProfileError } from "@/domain/errors/ProfileError";
import type { ProfileRepository } from "@/domain/repositories/ProfileRepository";
import { err, ok, type Result } from "@/domain/result";

type ProfileResponseDto = { profile?: unknown };

export class ProfileRepositoryImpl implements ProfileRepository {
  async getById(
    userId: string,
    signal?: AbortSignal,
  ): Promise<Result<PublicProfile, ProfileError>> {
    const result = await request<ProfileResponseDto>(
      `/users/${encodeURIComponent(userId)}/profile`,
      { signal },
    );
    return this.toResult(result);
  }

  async getMine(
    signal?: AbortSignal,
  ): Promise<Result<PublicProfile, ProfileError>> {
    const result = await request<ProfileResponseDto>("/me/profile", { signal });
    return this.toResult(result);
  }

  async updateMine(
    details: ProfileDetails,
  ): Promise<Result<PublicProfile, ProfileError>> {
    const result = await request<ProfileResponseDto>("/me/profile", {
      method: "PATCH",
      body: details,
    });
    return this.toResult(result);
  }

  private async toResult(
    result: Result<ProfileResponseDto, HttpError>,
  ): Promise<Result<PublicProfile, ProfileError>> {
    if (!result.ok) return err(await toProfileError(result.error));
    const profile = toProfile(result.value?.profile);
    return profile ? ok(profile) : err({ kind: "unexpected" });
  }
}

async function toProfileError(error: HttpError): Promise<ProfileError> {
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
      return problemToProfileError(error);
  }
}

const PROBLEM_TO_PROFILE_ERROR: Readonly<Record<string, ProfileError>> = {
  [ProblemType.userNotFound]: { kind: "not_found" },
  [ProblemType.tooManyRequests]: { kind: "too_many_requests" },
  [ProblemType.authRequired]: { kind: "unauthenticated" },
  [ProblemType.sessionExpired]: { kind: "unauthenticated" },
};

function problemToProfileError(
  error: Extract<HttpError, { kind: "problem" }>,
): ProfileError {
  if (error.status >= 500) return { kind: "unavailable" };
  if (error.type === ProblemType.validation) {
    return { kind: "invalid_input", issues: toFieldIssues(error.errors) };
  }
  return PROBLEM_TO_PROFILE_ERROR[error.type] ?? { kind: "unexpected" };
}

function textOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value : null;
}

function tags(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((t): t is string => typeof t === "string")
    : [];
}

type ProfileJson = Record<string, unknown> & {
  id: string;
  displayName: string;
  memberSince: string;
  stats: { gigsDone: number; gigsPosted: number };
};

function isStats(value: unknown): value is ProfileJson["stats"] {
  return (
    isObject(value) && isCount(value.gigsDone) && isCount(value.gigsPosted)
  );
}

function isProfileJson(data: unknown): data is ProfileJson {
  return (
    isObject(data) &&
    typeof data.id === "string" &&
    typeof data.displayName === "string" &&
    typeof data.memberSince === "string" &&
    isStats(data.stats)
  );
}

function toAffiliation(value: unknown): Affiliation {
  return value === "staff" ? "staff" : "student";
}

function toYear(value: unknown, affiliation: Affiliation): StudentYear | null {
  if (affiliation !== "student") return null;
  return STUDENT_YEARS.includes(value as StudentYear)
    ? (value as StudentYear)
    : null;
}

function toProfile(data: unknown): PublicProfile | null {
  if (!isProfileJson(data)) return null;
  const affiliation = toAffiliation(data.affiliation);
  const year = toYear(data.year, affiliation);

  return {
    id: data.id,
    displayName: data.displayName,
    memberSince: data.memberSince,
    verified: data.verified === true,
    affiliation,
    major: textOrNull(data.major),
    year,
    goodAt: tags(data.goodAt),
    hobbies: tags(data.hobbies),
    funFact: textOrNull(data.funFact),
    about: textOrNull(data.about),
    avatar: toAvatarChoice(data.avatar),
    stats: { gigsDone: data.stats.gigsDone, gigsPosted: data.stats.gigsPosted },
    reputation: toReputation(data.reputation),
  };
}

function toReputation(value: unknown): Reputation {
  if (!isObject(value)) {
    return { ratingCount: 0, averageRating: null, topHelper: false };
  }
  const average = value.averageRating;
  return {
    ratingCount: isCount(value.ratingCount) ? value.ratingCount : 0,
    averageRating:
      typeof average === "number" && average >= 1 && average <= 5
        ? average
        : null,
    topHelper: value.topHelper === true,
  };
}
