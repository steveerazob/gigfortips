import { AVATAR_STYLE, type AvatarChoice } from "@/domain/entities/Avatar";
import {
    normalizeTag,
    PROFILE_LIMITS,
    type Affiliation,
    type ProfileDetails,
    type PublicProfile,
    type StudentYear,
} from "@/domain/entities/Profile";
import type { ProfileError } from "@/domain/errors/ProfileError";
import * as Crypto from "expo-crypto";

const AVATAR_OPTIONS = 11;

function newSeed(): string {
  return Crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

export function newOptions(current: AvatarChoice | null): AvatarChoice[] {
  const fresh = Array.from({ length: AVATAR_OPTIONS }, () => ({
    style: AVATAR_STYLE,
    seed: newSeed(),
  }));
  return current ? [current, ...fresh.slice(1)] : fresh;
}

export type TagField = "goodAt" | "hobbies";
export type TextField = "displayName" | "major" | "funFact" | "about";

export type Form = {
  displayName: string;
  major: string;
  year: StudentYear | null;
  goodAt: string[];
  hobbies: string[];
  funFact: string;
  about: string;
  avatar: AvatarChoice | null;
};

export function toForm(profile: PublicProfile): Form {
  return {
    displayName: profile.displayName,
    major: profile.major ?? "",
    year: profile.year,
    goodAt: profile.goodAt,
    hobbies: profile.hobbies,
    funFact: profile.funFact ?? "",
    about: profile.about ?? "",
    avatar: profile.avatar,
  };
}

export function toDetails(
  form: Form,
  affiliation: Affiliation,
): ProfileDetails {
  return {
    displayName: form.displayName.replace(/\s+/g, " ").trim(),
    major: form.major.trim() || null,
    year: affiliation === "student" ? form.year : null,
    goodAt: form.goodAt,
    hobbies: form.hobbies,
    funFact: form.funFact.trim() || null,
    about: form.about.trim() || null,
    avatar: form.avatar,
  };
}

export function withTag(tags: string[], raw: string): string[] {
  const tag = normalizeTag(raw);
  if (tag === "") return tags;
  if (tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return tags;
  if (tags.length >= PROFILE_LIMITS.tagsMax) return tags;
  return [...tags, tag];
}

export function saveErrorMessage(error: ProfileError): string | null {
  switch (error.kind) {
    case "invalid_input":
      return null;
    case "offline":
      return "You're offline. Your changes weren't saved yet.";
    case "unavailable":
      return "Couldn't reach GigForTips. Try saving again.";
    case "too_many_requests":
      return "Too many saves in a short time. Wait a moment.";
    case "unauthenticated":
      return null;
    default:
      return "Something went wrong. Please try again.";
  }
}

export function isDirty(
  form: Form | null,
  initial: Form | null,
  tagInputs: Record<TagField, string>,
): boolean {
  if (form === null || initial === null) return false;
  return (
    JSON.stringify(form) !== JSON.stringify(initial) ||
    tagInputs.goodAt.trim() !== "" ||
    tagInputs.hobbies.trim() !== ""
  );
}

export type LoadState = "ready" | "loading" | "offline" | "error";

export function loadStateOf(
  hasForm: boolean,
  query: {
    status: "pending" | "error" | "success";
    fetchStatus: "fetching" | "paused" | "idle";
  },
  errorKind: ProfileError["kind"] | undefined,
): LoadState {
  if (hasForm) return "ready";
  if (query.fetchStatus === "paused" || errorKind === "offline") {
    return "offline";
  }
  return query.status === "error" ? "error" : "loading";
}

export function countsOf(form: Form) {
  return {
    displayName: `${form.displayName.length}/${PROFILE_LIMITS.nameMax}`,
    major: `${form.major.length}/${PROFILE_LIMITS.majorMax}`,
    funFact: `${form.funFact.length}/${PROFILE_LIMITS.funFactMax}`,
    about: `${form.about.length}/${PROFILE_LIMITS.aboutMax}`,
  };
}
