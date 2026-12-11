import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { config } from "../config";

const TOKEN_CLAIMS = {
  issuer: "gigfortips-api",
  audience: "gigfortips-app",
} as const;

export function signAccessToken(userId: string): string {
  return jwt.sign({}, config.jwtSecret, {
    subject: userId,
    expiresIn: config.accessTokenTtlSeconds,
    algorithm: "HS256",
    ...TOKEN_CLAIMS,
  });
}

export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
      ...TOKEN_CLAIMS,
    });
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return null;
    }
    return payload.sub;
  } catch (err) {
    const e = err as Error;
    if (e.name !== "TokenExpiredError") {
      console.warn("Token rejected:", e.name, "-", e.message);
    }
    return null;
  }
}

export function newRefreshToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
