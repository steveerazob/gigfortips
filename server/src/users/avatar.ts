export const AVATAR_STYLES = ["jonna-kids"] as const;
export type AvatarStyle = (typeof AVATAR_STYLES)[number];

export type Avatar = { style: AvatarStyle; seed: string };

const SEED_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;

function isAvatarStyle(value: unknown): value is AvatarStyle {
  return AVATAR_STYLES.includes(value as AvatarStyle);
}

export function toAvatar(style: unknown, seed: unknown): Avatar | null {
  return isAvatarStyle(style) &&
    typeof seed === "string" &&
    SEED_PATTERN.test(seed)
    ? { style, seed }
    : null;
}

export function readAvatarInput(
  value: unknown,
): { ok: true; avatar: Avatar | null } | { ok: false; message: string } {
  if (value === null) return { ok: true, avatar: null };
  if (typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, message: "Choose one of the avatars." };
  }
  const { style, seed } = value as Record<string, unknown>;
  const avatar = toAvatar(style, seed);
  return avatar
    ? { ok: true, avatar }
    : { ok: false, message: "Choose one of the avatars." };
}
