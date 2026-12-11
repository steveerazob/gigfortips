import type { DeviceAuthError } from "./DeviceAuthError";

export type AppLockError = DeviceAuthError | { kind: "storage_unavailable" };
