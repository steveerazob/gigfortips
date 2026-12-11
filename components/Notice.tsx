import { brand, colors, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { ComponentProps } from "react";
import {
    StyleSheet,
    Text,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  icon: IconName;
  text: string;
  style?: StyleProp<ViewStyle>;
  tone?: "alert" | "warm";
};

export function Notice({ icon, text, style, tone = "alert" }: Props) {
  const warm = tone === "warm";
  return (
    <View
      style={[styles.notice, warm && styles.warm, style]}
      accessibilityLiveRegion={warm ? "none" : "polite"}
    >
      <Ionicons
        name={icon}
        size={warm ? 20 : 16}
        color={warm ? brand.goldInk : colors.alert}
      />
      <Text style={[styles.text, warm && styles.warmText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.button,
    backgroundColor: colors.alertSoft,
  },
  text: {
    ...typography.caption,
    color: colors.text,
    flexShrink: 1,
  },
  warm: {
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 18,
    backgroundColor: colors.warm,
  },
  warmText: {
    lineHeight: 19,
    color: colors.warmInk,
  },
});
