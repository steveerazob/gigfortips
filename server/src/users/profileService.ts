import { transaction } from "../db";
import { gigService } from "../gigs/gigService";
import { ratingService, type Reputation } from "../ratings/ratingService";
import {
    affiliationFor,
    STUDENT_YEARS,
    type Affiliation,
    type StudentYear,
} from "./affiliation";
import { readAvatarInput, type Avatar } from "./avatar";
import { profileRepository } from "./profileRepository";
import { userRepository } from "./userRepository";

export const PROFILE_LIMITS = {
  majorMax: 60,
  funFactMax: 120,
  aboutMax: 280,
  tagMax: 24,
  tagsMax: 5,
} as const;

export { STUDENT_YEARS, type StudentYear };

export type ProfileFields = {
  major: string | null;
  year: StudentYear | null;
  goodAt: string[];
  hobbies: string[];
  funFact: string | null;
  about: string | null;
  avatar: Avatar | null; // null = sus iniciales
};

const EMPTY_PROFILE: ProfileFields = {
  major: null,
  year: null,
  goodAt: [],
  hobbies: [],
  funFact: null,
  about: null,
  avatar: null,
};

export type PublicProfile = ProfileFields & {
  id: string;
  displayName: string;
  memberSince: string;
  verified: true;
  affiliation: Affiliation;
  stats: { gigsDone: number; gigsPosted: number };
  reputation: Reputation;
};

export type FieldIssue = { field: string; message: string };

export type ProfileResult =
  | { ok: true; profile: PublicProfile }
  | { ok: false; code: "NOT_FOUND" };

export type UpdateProfileResult =
  | ProfileResult
  | { ok: false; code: "INVALID_INPUT"; issues: FieldIssue[] };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function readText(
  input: Record<string, unknown>,
  field: string,
  max: number,
  multiline: boolean,
  issues: FieldIssue[],
): string | null | undefined {
  if (!(field in input)) return undefined;
  const value = input[field];
  if (value === null) return null;
  if (typeof value !== "string") {
    issues.push({ field, message: "Must be text." });
    return undefined;
  }

  const text = multiline
    ? value.trim().replace(/\n{3,}/g, "\n\n")
    : oneLine(value);
  if (text === "") return null;
  if (text.length > max) {
    issues.push({ field, message: `Must be at most ${max} characters.` });
    return undefined;
  }
  return text;
}

function readTags(
  input: Record<string, unknown>,
  field: string,
  issues: FieldIssue[],
): string[] | undefined {
  if (!(field in input)) return undefined;
  const value = input[field];
  if (value === null) return [];
  if (!Array.isArray(value) || !value.every((t) => typeof t === "string")) {
    issues.push({ field, message: "Must be a list of words." });
    return undefined;
  }

  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of value as string[]) {
    const tag = oneLine(raw);
    if (tag === "" || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    tags.push(tag);
  }

  if (tags.some((t) => t.length > PROFILE_LIMITS.tagMax)) {
    issues.push({
      field,
      message: `Each one must be at most ${PROFILE_LIMITS.tagMax} characters.`,
    });
    return undefined;
  }
  if (tags.length > PROFILE_LIMITS.tagsMax) {
    issues.push({
      field,
      message: `Add at most ${PROFILE_LIMITS.tagsMax}.`,
    });
    return undefined;
  }
  return tags;
}

function readYear(
  input: Record<string, unknown>,
  issues: FieldIssue[],
): StudentYear | null | undefined {
  if (!("year" in input)) return undefined;
  const value = input.year;
  if (value === null || value === "") return null;
  if (!STUDENT_YEARS.includes(value as StudentYear)) {
    issues.push({ field: "year", message: "Choose one of the listed years." });
    return undefined;
  }
  return value as StudentYear;
}

function readDisplayName(
  input: Record<string, unknown>,
  issues: FieldIssue[],
): string | undefined {
  if (!("displayName" in input)) return undefined;
  const value = input.displayName;
  if (typeof value !== "string") {
    issues.push({ field: "displayName", message: "Must be text." });
    return undefined;
  }
  const name = oneLine(value);
  if (name.length < 2 || name.length > 40) {
    issues.push({
      field: "displayName",
      message: "Name must be between 2 and 40 characters long.",
    });
    return undefined;
  }
  return name;
}

function readAvatar(
  input: Record<string, unknown>,
  issues: FieldIssue[],
): Avatar | null | undefined {
  if (!("avatar" in input)) return undefined;
  const result = readAvatarInput(input.avatar);
  if (!result.ok) {
    issues.push({ field: "avatar", message: result.message });
    return undefined;
  }
  return result.avatar;
}

function buildProfile(userId: string): PublicProfile | undefined {
  const account = userRepository.findAccountById(userId);
  if (!account || !account.emailVerified) return undefined;

  const affiliation = affiliationFor(account.user.email);
  const stored = profileRepository.find(userId) ?? EMPTY_PROFILE;
  const fields = affiliation === "staff" ? { ...stored, year: null } : stored;
  const summary = gigService.summary(userId);
  const posted = summary.posted;
  const gigsDone = summary.working.completed;

  return {
    id: account.user.id,
    displayName: account.user.displayName,
    memberSince: account.user.createdAt,
    verified: true,
    affiliation,
    ...fields,
    stats: {
      gigsDone,
      gigsPosted:
        posted.open + posted.accepted + posted.completed + posted.cancelled,
    },
    reputation: ratingService.reputationFor(userId, gigsDone),
  };
}

export const profileService = {
  getPublic(userId: string): ProfileResult {
    if (!UUID_PATTERN.test(userId)) return { ok: false, code: "NOT_FOUND" };
    const profile = buildProfile(userId);
    return profile ? { ok: true, profile } : { ok: false, code: "NOT_FOUND" };
  },

  getMine(userId: string): ProfileResult {
    const profile = buildProfile(userId);
    return profile ? { ok: true, profile } : { ok: false, code: "NOT_FOUND" };
  },

  updateMine(
    userId: string,
    input: Record<string, unknown>,
  ): UpdateProfileResult {
    const account = userRepository.findAccountById(userId);
    if (!account || !account.emailVerified)
      return { ok: false, code: "NOT_FOUND" };
    const affiliation = affiliationFor(account.user.email);

    const issues: FieldIssue[] = [];
    const major = readText(
      input,
      "major",
      PROFILE_LIMITS.majorMax,
      false,
      issues,
    );

    const year = readYear(input, issues);

    if (affiliation === "staff" && year) {
      issues.push({
        field: "year",
        message: "Staff accounts don't have a year of study.",
      });
    }

    const goodAt = readTags(input, "goodAt", issues);
    const hobbies = readTags(input, "hobbies", issues);
    const funFact = readText(
      input,
      "funFact",
      PROFILE_LIMITS.funFactMax,
      false,
      issues,
    );
    const about = readText(
      input,
      "about",
      PROFILE_LIMITS.aboutMax,
      true,
      issues,
    );
    const avatar = readAvatar(input, issues);
    const displayName = readDisplayName(input, issues);

    if (issues.length > 0) return { ok: false, code: "INVALID_INPUT", issues };

    const current = profileRepository.find(userId) ?? EMPTY_PROFILE;
    const next: ProfileFields = {
      major: major === undefined ? current.major : major,
      year:
        affiliation === "staff"
          ? null
          : year === undefined
            ? current.year
            : year,
      goodAt: goodAt ?? current.goodAt,
      hobbies: hobbies ?? current.hobbies,
      funFact: funFact === undefined ? current.funFact : funFact,
      about: about === undefined ? current.about : about,
      avatar: avatar === undefined ? current.avatar : avatar,
    };

    transaction(() => {
      if (displayName !== undefined) {
        userRepository.updateDisplayName(userId, displayName);
      }
      profileRepository.save(userId, next, new Date().toISOString());
    });
    return this.getMine(userId);
  },
};
