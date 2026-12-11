import { config } from "../config";

export type Affiliation = "student" | "staff";

export function affiliationFor(email: string): Affiliation {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return config.staffDomains.includes(domain) ? "staff" : "student";
}

export const STUDENT_YEARS = [
  "freshman",
  "sophomore",
  "junior",
  "senior",
  "graduate",
] as const;
export type StudentYear = (typeof STUDENT_YEARS)[number];
