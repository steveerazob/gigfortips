import { isAvatarSeed } from "@/domain/entities/Avatar";
import {
    normalizeTag,
    PROFILE_LIMITS,
    type ProfileDetails,
} from "@/domain/entities/Profile";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import type { ProfileRepository } from "@/domain/repositories/ProfileRepository";
import { err } from "@/domain/result";

function oneLine(value: string | null): string | null {
  if (value === null) return null;
  const text = value.replace(/\s+/g, " ").trim();
  return text === "" ? null : text;
}

function cleanTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const tag = normalizeTag(raw);
    if (tag === "" || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    result.push(tag);
  }
  return result;
}

function validate(details: ProfileDetails): FieldIssue[] {
  const issues: FieldIssue[] = [];
  const tooLong = (field: string, value: string | null, max: number) => {
    if (value !== null && value.length > max) {
      issues.push({ field, message: `Must be at most ${max} characters.` });
    }
  };
  if (
    details.displayName.length < PROFILE_LIMITS.nameMin ||
    details.displayName.length > PROFILE_LIMITS.nameMax
  ) {
    issues.push({
      field: "displayName",
      message: `Name must be between ${PROFILE_LIMITS.nameMin} and ${PROFILE_LIMITS.nameMax} characters long.`,
    });
  }
  tooLong("major", details.major, PROFILE_LIMITS.majorMax);
  tooLong("funFact", details.funFact, PROFILE_LIMITS.funFactMax);
  tooLong("about", details.about, PROFILE_LIMITS.aboutMax);

  for (const field of ["goodAt", "hobbies"] as const) {
    if (details[field].length > PROFILE_LIMITS.tagsMax) {
      issues.push({ field, message: `Add at most ${PROFILE_LIMITS.tagsMax}.` });
    } else if (details[field].some((t) => t.length > PROFILE_LIMITS.tagMax)) {
      issues.push({
        field,
        message: `Each one must be at most ${PROFILE_LIMITS.tagMax} characters.`,
      });
    }
  }

  if (details.avatar && !isAvatarSeed(details.avatar.seed)) {
    issues.push({ field: "avatar", message: "Choose one of the avatars." });
  }
  return issues;
}

export function makeGetProfile(profiles: ProfileRepository) {
  return (userId: string, signal?: AbortSignal) =>
    profiles.getById(userId, signal);
}

export function makeGetMyProfile(profiles: ProfileRepository) {
  return (signal?: AbortSignal) => profiles.getMine(signal);
}

export function makeUpdateMyProfile(profiles: ProfileRepository) {
  return async (input: ProfileDetails) => {
    const cleaned: ProfileDetails = {
      displayName: oneLine(input.displayName) ?? "",
      major: oneLine(input.major),
      year: input.year,
      goodAt: cleanTags(input.goodAt),
      hobbies: cleanTags(input.hobbies),
      funFact: oneLine(input.funFact),
      about: input.about?.trim() ? input.about.trim() : null,
      avatar: input.avatar,
    };
    const issues = validate(cleaned);
    if (issues.length > 0)
      return err({ kind: "invalid_input" as const, issues });
    return profiles.updateMine(cleaned);
  };
}
