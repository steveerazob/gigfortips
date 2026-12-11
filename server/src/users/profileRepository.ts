import { db } from "../db";
import { STUDENT_YEARS, type StudentYear } from "./affiliation";
import { toAvatar } from "./avatar";
import type { ProfileFields } from "./profileService";

type ProfileRow = {
  user_id: string;
  major: string | null;
  year: string | null;
  good_at: string;
  hobbies: string;
  fun_fact: string | null;
  about: string | null;
  avatar_style: string | null;
  avatar_seed: string | null;
  updated_at: string;
};

function parseTags(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((t): t is string => typeof t === "string")
      : [];
  } catch {
    return [];
  }
}

function toYear(raw: string | null): StudentYear | null {
  return STUDENT_YEARS.includes(raw as StudentYear)
    ? (raw as StudentYear)
    : null;
}

export const profileRepository = {
  find(userId: string): ProfileFields | undefined {
    const row = db
      .prepare("SELECT * FROM user_profiles WHERE user_id = ?")
      .get(userId) as ProfileRow | undefined;
    return row
      ? {
          major: row.major,
          year: toYear(row.year),
          goodAt: parseTags(row.good_at),
          hobbies: parseTags(row.hobbies),
          funFact: row.fun_fact,
          about: row.about,
          avatar: toAvatar(row.avatar_style, row.avatar_seed),
        }
      : undefined;
  },

  save(userId: string, profile: ProfileFields, now: string): void {
    db.prepare(
      `INSERT INTO user_profiles (user_id, major, year, good_at, hobbies, fun_fact, about, avatar_style, avatar_seed, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         major = excluded.major,
         year = excluded.year,
         good_at = excluded.good_at,
         hobbies = excluded.hobbies,
         fun_fact = excluded.fun_fact,
         about = excluded.about,
         avatar_style = excluded.avatar_style,
         avatar_seed = excluded.avatar_seed,
         updated_at = excluded.updated_at`,
    ).run(
      userId,
      profile.major,
      profile.year,
      JSON.stringify(profile.goodAt),
      JSON.stringify(profile.hobbies),
      profile.funFact,
      profile.about,
      profile.avatar?.style ?? null,
      profile.avatar?.seed ?? null,
      now,
    );
  },
};
