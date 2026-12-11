export const AVATAR_STYLE = "jonna-kids" as const;
export type AvatarStyle = typeof AVATAR_STYLE;

export type AvatarChoice = { style: AvatarStyle; seed: string };

const SEED_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;

export function isAvatarSeed(seed: string): boolean {
  return SEED_PATTERN.test(seed);
}

export function toAvatarChoice(value: unknown): AvatarChoice | null {
  if (typeof value !== "object" || value === null) return null;
  const { style, seed } = value as Record<string, unknown>;
  return style === AVATAR_STYLE &&
    typeof seed === "string" &&
    isAvatarSeed(seed)
    ? { style: AVATAR_STYLE, seed }
    : null;
}

export function sameAvatar(
  a: AvatarChoice | null,
  b: AvatarChoice | null,
): boolean {
  return a?.style === b?.style && a?.seed === b?.seed;
}
