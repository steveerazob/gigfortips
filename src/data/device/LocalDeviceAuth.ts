import type { DeviceAuthError } from "@/domain/errors/DeviceAuthError";
import { err, ok, type Result } from "@/domain/result";
import type { DeviceAuth, DeviceAuthLevel } from "@/domain/services/DeviceAuth";
import * as LocalAuthentication from "expo-local-authentication";

function toDeviceAuthError(code: string): DeviceAuthError {
  switch (code) {
    case "user_cancel":
    case "system_cancel":
    case "app_cancel":
    case "user_fallback":
    case "timeout":
      return { kind: "cancelled" };
    case "lockout":
      return { kind: "locked_out" };
    case "authentication_failed":
      return { kind: "failed" };
    case "not_enrolled":
    case "passcode_not_set":
      return { kind: "not_set_up" };
    default:
      return { kind: "unavailable" };
  }
}

export class LocalDeviceAuth implements DeviceAuth {
  async level(): Promise<DeviceAuthLevel> {
    try {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      switch (level) {
        case LocalAuthentication.SecurityLevel.NONE:
          return "none";
        case LocalAuthentication.SecurityLevel.SECRET:
          return "passcode";
        default:
          return "biometric";
      }
    } catch {
      return "unknown";
    }
  }

  async authenticate(reason: string): Promise<Result<void, DeviceAuthError>> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        promptSubtitle: "Confirm it's you",
        cancelLabel: "Cancel",
        disableDeviceFallback: false,
      });
      if (result.success) return ok(undefined);
      if (__DEV__) console.log(`[device-auth] ${result.error}`);
      return err(toDeviceAuthError(result.error));
    } catch {
      return err({ kind: "unavailable" });
    }
  }
}
