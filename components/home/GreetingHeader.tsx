import { RoundButton } from "@/components/home/RoundButton";
import { UserAvatar } from "@/components/UserAvatar";
import type { AvatarChoice } from "@/domain/entities/Avatar";
import { brand, colors, fonts, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";

const AVATAR = 48;

type Props = {
  daytime: boolean;
  dayLabel: string;
  greeting: string;
  firstName: string;
  displayName: string;
  avatar: AvatarChoice | null;
  onScan: () => void;
  onOpenProfile: () => void;
};

export function GreetingHeader({
  daytime,
  dayLabel,
  greeting,
  firstName,
  displayName,
  avatar,
  onScan,
  onOpenProfile,
}: Props) {
  return (
    <View style={styles.greetingRow}>
      <View style={styles.greetingText}>
        <View style={styles.dayRow}>
          <Ionicons
            name={daytime ? "sunny-outline" : "moon-outline"}
            size={14}
            color={brand.goldInk}
          />
          <Text style={styles.day} maxFontSizeMultiplier={1.3}>
            {dayLabel}
          </Text>
        </View>
        <Text style={styles.greeting} accessibilityRole="header">
          <Text style={styles.greetingSoft}>{greeting},</Text>
          {"\n"}
          {firstName}
        </Text>
      </View>

      <RoundButton
        icon="scan-outline"
        label="Scan a gig's QR code"
        onPress={onScan}
      />
      <Pressable
        onPress={onOpenProfile}
        accessibilityRole="button"
        accessibilityLabel="Your profile"
        style={({ pressed }) => pressed && styles.pressed}
      >
        <UserAvatar
          name={displayName}
          avatar={avatar}
          size={AVATAR}
          tone="brand"
        />
        <View style={styles.verifiedDot} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  // ---- Saludo ----
  greetingRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  greetingText: {
    flex: 1,
    gap: spacing.sm,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  day: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  greeting: {
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 35,
    letterSpacing: -0.6,
    color: colors.text,
  },
  greetingSoft: {
    color: colors.textFaint,
  },
  verifiedDot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: brand.goldBright,
    borderWidth: 2.5,
    borderColor: colors.surface,
  },
});
