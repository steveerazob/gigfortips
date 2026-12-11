import type { FieldIssue } from "@/domain/errors/AuthError";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateLogin(email: string, password: string): FieldIssue[] {
  const issues: FieldIssue[] = [];

  if (email === "")
    issues.push({ field: "email", message: "Email is required." });
  if (password === "")
    issues.push({ field: "password", message: "Password is required." });
  return issues;
}

export function validateRegistration(input: {
  email: string;
  password: string;
  displayName: string;
}): FieldIssue[] {
  const issues: FieldIssue[] = [];

  if (input.email === "") {
    issues.push({ field: "email", message: "Email is required." });
  } else if (!input.email.includes("@")) {
    issues.push({ field: "email", message: "Enter a valid email address." });
  }

  if (input.password.length < 8) {
    issues.push({
      field: "password",
      message: "Password must be at least 8 characters long.",
    });
  }

  if (input.displayName.length < 2 || input.displayName.length > 40) {
    issues.push({
      field: "displayName",
      message: "Name must be between 2 and 40 characters long.",
    });
  }

  return issues;
}
