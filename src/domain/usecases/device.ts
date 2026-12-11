import type { AppLockError } from "@/domain/errors/AppLockError";
import type { DeviceAuthError } from "@/domain/errors/DeviceAuthError";
import type { AppLockPreference } from "@/domain/repositories/AppLockPreference";
import { err, ok, type Result } from "@/domain/result";
import type { DeviceAuth } from "@/domain/services/DeviceAuth";

export type ConfirmOutcome = "confirmed" | "not_protected";

export function makeConfirmSensitiveAction(deviceAuth: DeviceAuth) {
  return async (
    reason: string,
  ): Promise<Result<ConfirmOutcome, DeviceAuthError>> => {
    const level = await deviceAuth.level();
    if (level === "none") return ok("not_protected");

    const result = await deviceAuth.authenticate(reason);
    if (result.ok) return ok("confirmed");

    if (result.error.kind === "not_set_up") return ok("not_protected");

    return err(result.error);
  };
}

export function makeSetAppLock(
  preference: AppLockPreference,
  deviceAuth: DeviceAuth,
) {
  return async (
    userId: string,
    enabled: boolean,
  ): Promise<Result<void, AppLockError>> => {
    if (enabled && (await deviceAuth.level()) === "none") {
      return err({ kind: "not_set_up" });
    }

    const check = await deviceAuth.authenticate(
      enabled ? "Turn on app lock" : "Turn off app lock",
    );
    const canSkip = !enabled && !check.ok && check.error.kind === "not_set_up";
    if (!check.ok && !canSkip) return err(check.error);

    try {
      await preference.setEnabled(userId, enabled);
      return ok(undefined);
    } catch {
      return err({ kind: "storage_unavailable" });
    }
  };
}
