import {
    type ActivityRow,
    type AppLockSetting,
} from "@/presentation/viewmodels/useAccountViewModel";
import {
    brand,
    colors,
    fonts,
    minTouchSize,
    radius,
    shadows,
    spacing,
    typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { type ComponentProps, type ReactNode } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

const ACTIVITY_ICON: Record<ActivityRow["id"], IconName> = {
  working: "construct-outline",
  awaiting: "checkmark-done-outline",
  open: "megaphone-outline",
};

export function Section({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{title}</Text>
      <View style={styles.card}>{children}</View>
      {footer}
    </View>
  );
}

export function ActivityItem({ row }: { row: ActivityRow }) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${row.label}: ${row.count}`}
    >
      <Ionicons name={ACTIVITY_ICON[row.id]} size={20} color={colors.primary} />
      <Text style={styles.rowLabel}>{row.label}</Text>
      <View style={[styles.countPill, row.highlight && styles.countPillHot]}>
        <Text
          style={[styles.countText, row.highlight && styles.countTextHot]}
          maxFontSizeMultiplier={1.3}
        >
          {row.count}
        </Text>
      </View>
    </View>
  );
}

export function LinkRow({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      android_ripple={{ color: colors.skeleton }}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={[styles.rowLabel, styles.linkLabel]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export function SwitchRow({
  icon,
  label,
  value,
  disabled,
  busy,
  onChange,
}: {
  icon: IconName;
  label: string;
  value: boolean;
  disabled: boolean;
  busy: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Ionicons
        name={icon}
        size={20}
        color={disabled && !busy ? colors.textMuted : colors.primary}
      />
      <Text style={styles.rowLabel}>{label}</Text>
      {busy ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Switch
          value={value}
          onValueChange={onChange}
          disabled={disabled}
          accessibilityLabel={label}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.surface}
          ios_backgroundColor={colors.border}
        />
      )}
    </View>
  );
}

export function AppLockFooter({ setting }: { setting: AppLockSetting }) {
  if (setting.error) {
    return (
      <View style={styles.footerRow} accessibilityLiveRegion="polite">
        <Ionicons name="alert-circle" size={14} color={colors.danger} />
        <Text style={[styles.footerText, styles.footerError]}>
          {setting.error}
        </Text>
      </View>
    );
  }
  const text =
    setting.available === false
      ? "Set up a screen lock on your phone first."
      : "Asks for your fingerprint or screen lock when you open the app, or when you come back after a minute away.";
  return <Text style={styles.footerText}>{text}</Text>;
}

export function InfoRow({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <Text style={styles.rowLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    overflow: "hidden",
    ...shadows.card,
  },
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.textMuted,
    marginLeft: spacing.xs,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: minTouchSize + spacing.sm,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowPressed: {
    backgroundColor: colors.soft,
  },
  rowLabel: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  linkLabel: {
    fontFamily: fonts.semibold,
    color: colors.primary,
  },
  countPill: {
    minWidth: 28,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.chip,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
  },
  countPillHot: {
    backgroundColor: colors.accentSoft,
  },
  countText: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.primary,
  },
  countTextHot: {
    color: brand.goldInk,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginHorizontal: spacing.xs,
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
    marginHorizontal: spacing.xs,
    flexShrink: 1,
  },
  footerError: {
    fontFamily: fonts.semibold,
    color: colors.danger,
    marginHorizontal: 0,
  },
});
