import { CategoryCover } from "@/components/CategoryCover";
import { PressableScale } from "@/components/PressableScale";
import { UserAvatar } from "@/components/UserAvatar";
import type { AvatarChoice } from "@/domain/entities/Avatar";
import type { Gig, GigStatus } from "@/domain/entities/Gig";
import { categoryStyle } from "@/ui/categoryStyle";
import { formatMoney, isFresh, timeAgo } from "@/ui/format";
import {
    brand,
    colors,
    fonts,
    radius,
    shadows,
    spacing,
    typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";

export const GIG_CARD_HEIGHT = 138;
export const GIG_TILE_HEIGHT = 246;

const TILE = 52;
const COVER_HEIGHT = 140;
const TITLE_BOX = 40;
const MAX_FONT_SCALE = 1.3;
const TILE_FONT_SCALE = 1.2;

type BadgeTone = "gold" | "navy" | "green" | "muted";

const STATUS_BADGE: Record<GigStatus, { label: string; tone: BadgeTone }> = {
  open: { label: "Open", tone: "green" },
  accepted: { label: "Accepted", tone: "navy" },
  completed: { label: "Done", tone: "muted" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

type Props = {
  gig: Gig;
  categoryLabel: string;
  onPress: (id: string) => void;
  onPressIn?: (id: string) => void;
  variant?: "feed" | "mine";
};

type Person = {
  name: string | null;
  avatar: AvatarChoice | null;
  text: string;
};

function personLine(gig: Gig, variant: "feed" | "mine"): Person {
  if (variant === "feed") {
    return {
      name: gig.ownerName,
      avatar: gig.ownerAvatar,
      text: gig.isMine ? "You" : gig.ownerName,
    };
  }
  if (!gig.isMine) {
    return {
      name: gig.ownerName,
      avatar: gig.ownerAvatar,
      text: `For ${gig.ownerName}`,
    };
  }
  if (gig.workerName && gig.status !== "cancelled") {
    return {
      name: gig.workerName,
      avatar: gig.workerAvatar,
      text: `${gig.workerName} is on it`,
    };
  }
  return {
    name: null,
    avatar: null,
    text:
      gig.status === "cancelled" ? "You cancelled it" : "Waiting for a student",
  };
}

function GigCardBase(props: Props) {
  return props.variant === "mine" ? (
    <MineCard {...props} />
  ) : (
    <FeedTile {...props} />
  );
}

function FeedTile({ gig, categoryLabel, onPress, onPressIn }: Props) {
  const price = formatMoney(gig.priceCents);
  const posted = timeAgo(gig.createdAt);
  const person = personLine(gig, "feed");
  const badge = gig.isMine ? "Yours" : isFresh(gig.createdAt) ? "New" : null;

  return (
    <PressableScale
      onPress={() => onPress(gig.id)}
      onPressIn={() => onPressIn?.(gig.id)}
      accessibilityRole="button"
      accessibilityLabel={`${gig.title}. ${categoryLabel}. ${price} tip. Posted by ${person.text}, ${posted}.`}
      style={styles.tile}
    >
      <CategoryCover
        category={gig.category}
        height={COVER_HEIGHT}
        badge={badge}
      />

      <View style={styles.tilePerson}>
        <UserAvatar name={gig.ownerName} avatar={person.avatar} size={20} />
        <Text
          style={styles.tileName}
          numberOfLines={1}
          maxFontSizeMultiplier={TILE_FONT_SCALE}
        >
          {person.text}
        </Text>
        {gig.isMine ? null : (
          <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
        )}
      </View>

      <View style={styles.titleBox}>
        <Text
          style={styles.tileTitle}
          numberOfLines={2}
          maxFontSizeMultiplier={TILE_FONT_SCALE}
        >
          {gig.title}
        </Text>
      </View>

      <View style={styles.tilePriceRow}>
        <Text style={styles.tilePrice} maxFontSizeMultiplier={TILE_FONT_SCALE}>
          {price}
        </Text>
        <Text
          style={styles.tileMeta}
          numberOfLines={1}
          maxFontSizeMultiplier={TILE_FONT_SCALE}
        >
          tip · {posted}
        </Text>
      </View>
    </PressableScale>
  );
}

function MineCard({ gig, categoryLabel, onPress, onPressIn }: Props) {
  const look = categoryStyle(gig.category);
  const price = formatMoney(gig.priceCents);
  const posted = timeAgo(gig.createdAt);
  const person = personLine(gig, "mine");
  const statusBadge = STATUS_BADGE[gig.status];
  const faded = gig.status === "cancelled";

  return (
    <PressableScale
      onPress={() => onPress(gig.id)}
      onPressIn={() => onPressIn?.(gig.id)}
      android_ripple={{ color: colors.skeleton }}
      accessibilityRole="button"
      accessibilityLabel={`${gig.title}. ${statusBadge.label}. ${categoryLabel}. ${price}. ${person.text}. Posted ${posted}.`}
      style={[styles.card, faded && styles.faded]}
    >
      <View style={styles.top}>
        <View style={[styles.iconTile, { backgroundColor: look.tint }]}>
          <Ionicons name={look.icon} size={24} color={look.ink} />
        </View>

        <View style={styles.heading}>
          <Text
            style={styles.title}
            numberOfLines={2}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {gig.title}
          </Text>
          <Text
            style={styles.meta}
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {categoryLabel} · {posted}
          </Text>
        </View>

        <Badge label={statusBadge.label} tone={statusBadge.tone} />
      </View>

      <View style={styles.bottom}>
        <View style={styles.owner}>
          {person.name ? (
            <UserAvatar name={person.name} avatar={person.avatar} size={28} />
          ) : (
            <View style={styles.waiting}>
              <Ionicons
                name={
                  gig.status === "cancelled" ? "close" : "hourglass-outline"
                }
                size={14}
                color={colors.primary}
              />
            </View>
          )}
          <Text
            style={styles.ownerName}
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {person.text}
          </Text>
        </View>
        <Text style={styles.price} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {price}
        </Text>
      </View>
    </PressableScale>
  );
}

const BADGE_COLORS: Record<BadgeTone, { background: string; text: string }> = {
  gold: { background: colors.accentSoft, text: brand.goldInk },
  navy: { background: colors.primarySoft, text: colors.primary },
  green: { background: colors.moneySoft, text: colors.money },
  muted: { background: colors.border, text: colors.textMuted },
};

function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  const palette = BADGE_COLORS[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <Text
        style={[styles.badgeText, { color: palette.text }]}
        maxFontSizeMultiplier={1}
      >
        {label}
      </Text>
    </View>
  );
}

export const GigCard = memo(GigCardBase);

const styles = StyleSheet.create({
  tile: {
    height: GIG_TILE_HEIGHT,
    overflow: "hidden",
  },
  tilePerson: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    height: 20,
  },
  tileName: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text,
    flexShrink: 1,
  },
  titleBox: {
    height: TITLE_BOX,
    marginTop: 6,
  },
  tileTitle: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 19,
    color: colors.textBody,
  },
  tilePriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    marginTop: 4,
  },
  tilePrice: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.money,
  },
  tileMeta: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
    flexShrink: 1,
  },
  card: {
    height: GIG_CARD_HEIGHT,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    justifyContent: "space-between",
    ...shadows.card,
  },
  faded: {
    opacity: 0.6,
  },
  top: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  iconTile: {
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
    fontSize: 16,
    lineHeight: 22,
    color: colors.text,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.chip,
  },
  badgeText: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  owner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexShrink: 1,
  },
  waiting: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  ownerName: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
  },
  price: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.money,
  },
});
