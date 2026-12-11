import type { AvatarChoice } from "./Avatar";

export type Affiliation = "student" | "staff";

export const STUDENT_YEARS = [
  "freshman",
  "sophomore",
  "junior",
  "senior",
  "graduate",
] as const;

export type StudentYear = (typeof STUDENT_YEARS)[number];

export const PROFILE_LIMITS = {
  nameMin: 2,
  nameMax: 40,
  majorMax: 60,
  funFactMax: 120,
  aboutMax: 280,
  tagMax: 24,
  tagsMax: 5,
} as const;

export type ProfileDetails = {
  displayName: string;
  major: string | null;
  year: StudentYear | null;
  goodAt: string[];
  hobbies: string[];
  funFact: string | null;
  about: string | null;
  avatar: AvatarChoice | null;
};

export type Reputation = {
  ratingCount: number;
  averageRating: number | null;
  topHelper: boolean;
};

export type PublicProfile = ProfileDetails & {
  id: string;
  memberSince: string;
  verified: boolean;
  affiliation: Affiliation;
  stats: { gigsDone: number; gigsPosted: number };
  reputation: Reputation;
};

export function normalizeTag(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

export function hasProfileDetails(profile: ProfileDetails): boolean {
  return (
    profile.major !== null ||
    profile.year !== null ||
    profile.goodAt.length > 0 ||
    profile.hobbies.length > 0 ||
    profile.funFact !== null ||
    profile.about !== null
  );
}
