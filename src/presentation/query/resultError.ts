import type { Result } from "@/domain/result";

export class ResultError<E extends { kind: string }> extends Error {
  readonly error: E;

  constructor(error: E) {
    super(`Request failed: ${error.kind}`);
    this.name = "ResultError";
    this.error = error;
  }
}

export function unwrap<T, E extends { kind: string }>(result: Result<T, E>): T {
  if (result.ok) return result.value;
  throw new ResultError(result.error);
}

export function getErrorKind(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    (error as Error).name === "ResultError"
  ) {
    return (error as ResultError<{ kind: string }>).error.kind;
  }
  return null;
}

export function getDomainError<E extends { kind: string }>(
  error: unknown,
): E | null {
  return getErrorKind(error) !== null ? (error as ResultError<E>).error : null;
}
