import { createHmac, hkdfSync, randomInt, timingSafeEqual } from "node:crypto";
import { config } from "../config";

export type CodePurpose = "verify" | "reset";

function deriveKey(info: string): Buffer {
  return Buffer.from(hkdfSync("sha256", config.jwtSecret, "", info, 32));
}

const CODE_KEYS: Record<CodePurpose, Buffer> = {
  verify: deriveKey("gigfortips email verification codes"),
  reset: deriveKey("gigfortips password reset codes"),
};

export function newEmailCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashEmailCode(
  purpose: CodePurpose,
  userId: string,
  code: string,
): string {
  return createHmac("sha256", CODE_KEYS[purpose])
    .update(`${userId}:${code}`)
    .digest("hex");
}

export function isSameHash(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}
