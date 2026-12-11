export type ScreenState<T> =
  | { status: "loading" }
  | { status: "success"; data: T; stale: boolean }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "offline"; cached: T | null };

export const loading = <T>(): ScreenState<T> => ({ status: "loading" });

export const success = <T>(data: T, stale = false): ScreenState<T> => ({
  status: "success",
  data,
  stale,
});

export const empty = <T>(): ScreenState<T> => ({ status: "empty" });

export const failure = <T>(message: string): ScreenState<T> => ({
  status: "error",
  message,
});

export const offline = <T>(cached: T | null): ScreenState<T> => ({
  status: "offline",
  cached,
});
