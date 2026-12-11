import { API_URL } from "@/config";
import { tokenStorage, type StoredSession } from "@/data/local/tokenStorage";
import { ProblemType } from "@/data/remote/problemTypes";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import { err, ok, type Result } from "@/domain/result";
import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

export type FieldError = { detail: string; pointer: string };

export type HttpError =
  | { kind: "offline" }
  | { kind: "timeout" }
  | { kind: "cancelled" }
  | {
      kind: "problem";
      status: number;
      type: string;
      title: string;
      detail?: string;
      errors: FieldError[];
    }
  | { kind: "invalid_response"; status?: number };

const BASE_URL = `${API_URL}/v1`;
const TIMEOUT_MS = 10_000;
const JSON_HEADERS = { "Content-Type": "application/json" };

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
  headers: JSON_HEADERS,
});

const refreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
  headers: JSON_HEADERS,
});

api.interceptors.request.use(async (config) => {
  const session = await tokenStorage.get();
  if (session) {
    config.headers.set("Authorization", `Bearer ${session.accessToken}`);
  }
  return config;
});

type Listener = () => void;
const sessionExpiredListeners = new Set<Listener>();

export function onSessionExpired(listener: Listener): () => void {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

async function endSession(): Promise<void> {
  await tokenStorage.clear();
  sessionExpiredListeners.forEach((listener) => listener());
}

type RefreshOutcome = "refreshed" | "rejected" | "unreachable";

let refreshInFlight: Promise<RefreshOutcome> | null = null;

function toStoredSession(data: unknown): StoredSession | null {
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;
  if (typeof d.accessToken !== "string" || typeof d.refreshToken !== "string") {
    return null;
  }
  return { accessToken: d.accessToken, refreshToken: d.refreshToken };
}

async function refreshSession(): Promise<RefreshOutcome> {
  const current = await tokenStorage.get();
  if (!current) return "rejected";

  try {
    const response = await refreshClient.post("/auth/refresh", {
      refreshToken: current.refreshToken,
    });
    const next = toStoredSession(response.data);
    if (!next) return "unreachable";

    const still = await tokenStorage.get();
    if (still?.refreshToken !== current.refreshToken) return "rejected";

    const saved = await tokenStorage.save(next);
    if (__DEV__) console.log("[auth] session refreshed");
    return saved ? "refreshed" : "unreachable";
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return "rejected";
    }
    return "unreachable";
  }
}

function refreshOnce(): Promise<RefreshOutcome> {
  if (refreshInFlight) {
    if (__DEV__) console.log("[auth] waiting for the refresh in flight");
    return refreshInFlight;
  }
  if (__DEV__) console.log("[auth] access token expired, refreshing");
  refreshInFlight = refreshSession().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

function isSessionRejection(error: AxiosError): boolean {
  if (error.response?.status !== 401) return false;
  const problem = parseProblem(error.response.data);
  return (
    problem?.kind === "problem" &&
    (problem.type === ProblemType.sessionExpired ||
      problem.type === ProblemType.authRequired)
  );
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      !axios.isAxiosError(error) ||
      !error.config ||
      !isSessionRejection(error)
    ) {
      return Promise.reject(error);
    }

    const config = error.config as RetriableConfig;
    const session = await tokenStorage.get();

    if (!session) return Promise.reject(error);

    if (config._retried) {
      await endSession();
      return Promise.reject(error);
    }
    config._retried = true;

    const sentHeader = config.headers.get("Authorization");
    if (sentHeader !== `Bearer ${session.accessToken}`) {
      return api.request(config);
    }

    const outcome = await refreshOnce();
    if (outcome === "refreshed") return api.request(config);

    if (outcome === "rejected") {
      await endSession();
      return Promise.reject(error);
    }

    return Promise.reject(
      new AxiosError(
        "Could not refresh the session",
        AxiosError.ERR_NETWORK,
        config,
      ),
    );
  },
);

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
};

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<Result<T, HttpError>> {
  try {
    const response = await api.request<T>({
      url: path,
      method: options.method ?? "GET",
      data: options.body,
      signal: options.signal,
      headers: options.headers,
    });
    return ok(response.data);
  } catch (error) {
    return err(toHttpError(error));
  }
}

export function toFieldIssues(errors: FieldError[]): FieldIssue[] {
  return errors.map((e) => ({
    field: e.pointer.startsWith("#/") ? e.pointer.slice(2) : e.pointer,
    message: e.detail,
  }));
}

function toHttpError(error: unknown): HttpError {
  if (axios.isCancel(error)) return { kind: "cancelled" };
  if (!axios.isAxiosError(error)) return { kind: "invalid_response" };

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return { kind: "timeout" };
  }

  if (!error.response) return { kind: "offline" };

  const problem = parseProblem(error.response.data);
  if (problem) return problem;

  return { kind: "invalid_response", status: error.response.status };
}

function parseProblem(data: unknown): HttpError | null {
  const body = typeof data === "string" ? safeJsonParse(data) : data;
  if (typeof body !== "object" || body === null) return null;

  const p = body as Record<string, unknown>;
  if (
    typeof p.type !== "string" ||
    typeof p.title !== "string" ||
    typeof p.status !== "number"
  ) {
    return null;
  }

  return {
    kind: "problem",
    status: p.status,
    type: p.type,
    title: p.title,
    detail: typeof p.detail === "string" ? p.detail : undefined,
    errors: Array.isArray(p.errors) ? (p.errors as FieldError[]) : [],
  };
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
