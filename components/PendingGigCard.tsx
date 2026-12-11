import type { PendingGig } from "@/domain/entities/PendingGig";
import { categoryStyle } from "@/ui/categoryStyle";
import { formatMoney } from "@/ui/format";
import {
    colors,
    fonts,
    radius,
    shadows,
    spacing,
    typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const TILE = 44;
const MAX_FONT_SCALE = 1.3;

type Props = {
  item: PendingGig;
  categoryLabel: string;
  onDiscard: (opId: string) => void;
};

function describe(item: PendingGig): { badge: string; detail: string } {
  if (item.status === "waiting") {
    return {
      badge: "Waiting",
      detail: "Posts automatically when you're back online.",
    };
  }
  return {
    badge: "Couldn't post",
    detail:
      item.failure === "invalid_input"
        ? "The server didn't accept these details. Discard it and post it again."
        : "The server rejected this gig. Discard it and try again later.",
  };
}

function PendingGigCardBase({ item, categoryLabel, onDiscard }: Props) {
  const look = categoryStyle(item.input.category);
  const price = formatMoney(item.input.priceCents);
  const failed = item.status === "failed";
  const { badge, detail } = describe(item);

  return (
    <View
      style={[styles.card, failed && styles.cardFailed]}
      accessible
      accessibilityLabel={`${item.input.title}. ${categoryLabel}. ${price}. ${badge}. ${detail}`}
    >
      <View style={styles.top}>
        <View style={[styles.tile, { backgroundColor: look.tint }]}>
          <Ionicons name={look.icon} size={20} color={look.ink} />
        </View>

        <View style={styles.heading}>
          <Text
            style={styles.title}
            numberOfLines={2}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {item.input.title}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {categoryLabel}
            </Text>
            <View style={[styles.badge, failed && styles.badgeFailed]}>
              <Ionicons
                name={failed ? "alert-circle" : "time-outline"}
                size={12}
                color={failed ? colors.danger : colors.alert}
              />
              <Text
                style={[styles.badgeText, failed && styles.badgeTextFailed]}
                maxFontSizeMultiplier={1}
              >
                {badge}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.price} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {price}
        </Text>
      </View>

      <View style={styles.bottom}>
        <Text
          style={[styles.detail, failed && styles.detailFailed]}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {detail}
        </Text>
        <Pressable
          onPress={() => onDiscard(item.opId)}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Discard ${item.input.title}`}
        >
          <Text style={styles.discard}>Discard</Text>
        </Pressable>
      </View>
    </View>
  );
}

export const PendingGigCard = memo(PendingGigCardBase);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.alert,
    ...shadows.card,
  },
  cardFailed: {
    borderStyle: "solid",
    borderColor: colors.danger,
  },
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.button,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.chip,
    backgroundColor: colors.alertSoft,
  },
  badgeFailed: {
    backgroundColor: colors.border,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.text,
  },
  badgeTextFailed: {
    color: colors.danger,
  },
  price: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.money,
  },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  detail: {
    ...typography.caption,
    color: colors.textMuted,
    flex: 1,
  },
  detailFailed: {
    color: colors.danger,
  },
  discard: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.danger,
  },
});
