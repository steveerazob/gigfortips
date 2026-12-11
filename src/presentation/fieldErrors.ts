import type { FieldIssue } from "@/domain/errors/FieldIssue";

export function toFieldErrors(issues: FieldIssue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    if (!errors[issue.field]) errors[issue.field] = issue.message;
  }
  return errors;
}
