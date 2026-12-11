import type { DeviceAuthError } from "@/domain/errors/DeviceAuthError";
import type { Result } from "@/domain/result";

export type DeviceAuthLevel = "none" | "passcode" | "biometric" | "unknown";

export interface DeviceAuth {
  level(): Promise<DeviceAuthLevel>;
  authenticate(reason: string): Promise<Result<void, DeviceAuthError>>;
}
