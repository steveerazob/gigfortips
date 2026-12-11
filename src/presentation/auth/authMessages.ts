import type { AuthError } from "@/domain/errors/AuthError";

export { toFieldErrors } from "@/presentation/fieldErrors";

export function formMessage(error: AuthError): string | null {
  switch (error.kind) {
    case "invalid_input":
      return null;
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "email_taken":
      return "This email is already registered.";
    case "too_many_attempts":
      return "Too many attempts. Please wait a minute and try again.";
    case "unavailable":
      return "Can't reach the server. Check your connection and try again.";
    case "unexpected":
      return "Something went wrong. Please try again.";
  }
}
