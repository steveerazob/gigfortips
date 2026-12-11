export type DeviceAuthError =
  | { kind: "cancelled" }
  | { kind: "locked_out" }
  | { kind: "failed" }
  | { kind: "not_set_up" }
  | { kind: "unavailable" };
