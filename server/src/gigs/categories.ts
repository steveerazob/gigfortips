export const GIG_CATEGORIES = [
  { id: "design", label: "Design" },
  { id: "tech", label: "Tech help" },
  { id: "errands", label: "Moving & errands" },
  { id: "photo", label: "Photo & video" },
  { id: "language", label: "Language practice" },
  { id: "other", label: "Other" },
] as const;

export type GigCategory = (typeof GIG_CATEGORIES)[number]["id"];

export function isGigCategory(value: unknown): value is GigCategory {
  return (
    typeof value === "string" && GIG_CATEGORIES.some((c) => c.id === value)
  );
}
