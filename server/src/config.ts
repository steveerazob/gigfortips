import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function positiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`${name} must be a positive whole number`);
  }
  return n;
}

export type EmailDelivery = "console";

function emailDelivery(): EmailDelivery {
  const raw = (process.env.EMAIL_DELIVERY ?? "console").trim().toLowerCase();
  if (raw !== "console") {
    throw new Error(`EMAIL_DELIVERY must be "console" (got "${raw}")`);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "EMAIL_DELIVERY=console prints verification codes to the log: not allowed in production",
    );
  }
  return raw;
}

function domainList(raw: string): string[] {
  return raw
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter((domain) => domain.length > 0);
}

const universityDomains = domainList(required("UNIVERSITY_EMAIL_DOMAINS"));

function staffDomains(): string[] {
  const domains = domainList(process.env.STAFF_EMAIL_DOMAINS ?? "");
  const unknown = domains.filter((d) => !universityDomains.includes(d));
  if (unknown.length > 0) {
    throw new Error(
      `STAFF_EMAIL_DOMAINS must also be in UNIVERSITY_EMAIL_DOMAINS (not found: ${unknown.join(", ")})`,
    );
  }
  return domains;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: required("JWT_SECRET"),
  universityDomains,
  staffDomains: staffDomains(),
  dbPath: process.env.DB_PATH ?? "gigfortips.db",
  accessTokenTtlSeconds: positiveInt("ACCESS_TOKEN_TTL_SECONDS", 15 * 60),
  refreshTokenTtlDays: positiveInt("REFRESH_TOKEN_TTL_DAYS", 30),
  emailDelivery: emailDelivery(),
};
