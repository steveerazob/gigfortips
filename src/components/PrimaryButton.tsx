import { PressableScale } from "@/components/PressableScale";
import {
    brand,
    colors,
    fonts,
    gradients,
    minTouchSize,
    radius,
    spacing,
    typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import type { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "gold";
  trailingIcon?: IconName;
};

const VARIANTS = {
  primary: {
    content: colors.surface,
    haptic: "none",
    ripple: brand.rippleOnNavy,
  },
  gold: { content: brand.navyDeep, haptic: "tap", ripple: brand.rippleOnGold },
} as const;

function ButtonContent({
  title,
  loading,
  gold,
  color,
  trailingIcon,
}: {
  title: string;
  loading: boolean;
  gold: boolean;
  color: string;
  trailingIcon?: IconName;
}) {
  if (loading) return <ActivityIndicator color={color} />;
  return (
    <View style={styles.row}>
      <Text style={[styles.title, gold && styles.goldTitle]}>{title}</Text>
      {trailingIcon ? (
        <Ionicons name={trailingIcon} size={20} color={color} />
      ) : null}
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  trailingIcon,
}: Props) {
  const isGold = variant === "gold";
  const look = VARIANTS[variant];

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      onPress={onPress}
      disabled={disabled || loading}
      haptic={look.haptic}
      hapticOn="pressIn"
      android_ripple={{ color: look.ripple, foreground: true }}
      style={[
        styles.button,
        isGold && styles.gold,
        disabled && styles.disabled,
      ]}
    >
      {isGold ? (
        <LinearGradient
          colors={gradients.gold}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, styles.gradient]}
        />
      ) : null}

      <ButtonContent
        title={title}
        loading={loading}
        gold={isGold}
        color={look.content}
        trailingIcon={trailingIcon}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minTouchSize + spacing.sm,
    borderRadius: radius.button,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  gold: {
    backgroundColor: brand.gold,
    shadowColor: brand.gold,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  gradient: {
    borderRadius: radius.button,
  },
  disabled: {
    opacity: 0.4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  title: {
    ...typography.subheading,
    color: colors.surface,
    letterSpacing: 0.3,
  },
  goldTitle: {
    fontFamily: fonts.bold,
    color: brand.navyDeep,
  },
});
