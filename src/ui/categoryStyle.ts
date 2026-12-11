import type Ionicons from "@react-native-vector-icons/ionicons";
import type { ComponentProps } from "react";

type IconName = ComponentProps<typeof Ionicons>["name"];

export type CategoryStyle = {
  icon: IconName;
  tint: string;
  ink: string;
};

const STYLES: Record<string, CategoryStyle> = {
  design: { icon: "color-palette-outline", tint: "#F4ECD6", ink: "#8A6A1F" },
  tech: { icon: "laptop-outline", tint: "#E6EBF4", ink: "#16305C" },
  errands: { icon: "cube-outline", tint: "#E3F2EA", ink: "#1F7A4D" },
  photo: { icon: "camera-outline", tint: "#F6E6EC", ink: "#8A3B57" },
  language: { icon: "chatbubbles-outline", tint: "#E8E4F6", ink: "#4B3C8A" },
  other: { icon: "sparkles-outline", tint: "#ECE8DF", ink: "#5B6780" },
};

const FALLBACK: CategoryStyle = {
  icon: "briefcase-outline",
  tint: "#ECE8DF",
  ink: "#5B6780",
};

export function categoryStyle(categoryId: string): CategoryStyle {
  return STYLES[categoryId] ?? FALLBACK;
}
