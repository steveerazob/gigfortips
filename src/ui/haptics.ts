import * as Haptics from "expo-haptics";

export type HapticKind = "none" | "select" | "tap";

export function playHaptic(kind: HapticKind): void {
  const ignore = () => {};
  switch (kind) {
    case "select":
      Haptics.selectionAsync().catch(ignore);
      return;
    case "tap":
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore);
      return;
    case "none":
      return;
  }
}
