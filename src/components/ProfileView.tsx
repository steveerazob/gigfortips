import { TopHelperBadge } from "@/components/TopHelperBadge";
import { UserAvatar } from "@/components/UserAvatar";
import {
    hasProfileDetails,
    type Affiliation,
    type PublicProfile,
    type Reputation,
    type StudentYear,
} from "@/domain/entities/Profile";
import { firstName } from "@/ui/format";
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
import type { ComponentProps, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

type IconName = ComponentProps<typeof Ionicons>["name"];

const AVATAR = 96;
const MONTH_MS = 30 * 24 * 60 * 60 * 1000;

export const YEAR_LABELS: Record<StudentYear, string> = {
  freshman: "Freshman",
  sophomore: "Sophomore",
  junior: "Junior",
  senior: "Senior",
  graduate: "Graduate student",
};

export const AFFILIATION_COPY: Record<
  Affiliation,
  {
    badge: string;
    badgeA11y: string;
    accountLabel: string;
    domain: string;
    majorIcon: IconName;
    majorPrefix: string;
  }
> = {
  student: {
    badge: "Verified student",
    badgeA11y: "Verified Keiser student",
    accountLabel: "Student account",
    domain: "@student.keiseruniversity.edu",
    majorIcon: "school-outline",
    majorPrefix: "Studies",
  },
  staff: {
    badge: "Verified Keiser staff",
    badgeA11y: "Verified Keiser staff",
    accountLabel: "Keiser staff account",
    domain: "@keiseruniversity.edu",
    majorIcon: "briefcase-outline",
    majorPrefix: "Works in",
  },
};

function tenure(memberSince: string): { value: string; label: string } {
  const time = new Date(memberSince).getTime();
  const months = Number.isNaN(time)
    ? 0
    : Math.floor((Date.now() - time) / MONTH_MS);
  if (months < 1) return { value: "New", label: "Member" };
  return {
    value: String(months),
    label: months === 1 ? "Month here" : "Months here",
  };
}

type Props = {
  profile: PublicProfile;
  isMe?: boolean;
};

export function ProfileView({ profile, isMe = false }: Props) {
  const name = firstName(profile.displayName);
  const time = tenure(profile.memberSince);
  const copy = AFFILIATION_COPY[profile.affiliation];
  const rating = ratingStat(profile.reputation);

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.identity}>
          <View>
            <UserAvatar
              name={profile.displayName}
              avatar={profile.avatar}
              size={AVATAR}
              tone="brand"
              style={styles.avatar}
            />
            {profile.verified ? (
              <View style={styles.badge} accessibilityLabel={copy.badgeA11y}>
                <Ionicons name="checkmark" size={16} color={brand.navy} />
              </View>
            ) : null}
          </View>
          <Text
            style={styles.name}
            numberOfLines={2}
            accessibilityRole="header"
          >
            {name}
          </Text>
          {profile.verified ? (
            <View style={styles.verifiedRow}>
              <Ionicons
                name="shield-checkmark-outline"
                size={14}
                color={colors.textMuted}
              />
              <Text style={styles.verifiedText}>{copy.badge}</Text>
            </View>
          ) : null}
          {profile.reputation.topHelper ? <TopHelperBadge /> : null}
        </View>

        <View style={styles.stats}>
          <Stat value={rating.value} label={rating.label} />
          <View style={styles.statDivider} />
          <Stat value={String(profile.stats.gigsDone)} label="Gigs done" />
          <View style={styles.statDivider} />
          <Stat value={String(profile.stats.gigsPosted)} label="Gigs posted" />
          <View style={styles.statDivider} />
          <Stat value={time.value} label={time.label} />
        </View>
      </View>

      {hasProfileDetails(profile) ? (
        <ProfileDetails profile={profile} />
      ) : (
        <View style={styles.empty}>
          <Ionicons name="person-outline" size={22} color={colors.textMuted} />
          <Text style={styles.emptyText}>
            {emptyText(isMe, profile.affiliation, name)}
          </Text>
        </View>
      )}
    </View>
  );
}

function emptyText(
  isMe: boolean,
  affiliation: PublicProfile["affiliation"],
  name: string,
): string {
  if (!isMe) return `${name} hasn't added profile details yet.`;
  const first = affiliation === "staff" ? "department" : "major";
  return `Add your ${first}, what you're good at and a fun fact, so students know who they're working with.`;
}

function ProfileDetails({ profile }: { profile: PublicProfile }) {
  const copy = AFFILIATION_COPY[profile.affiliation];
  return (
    <View style={styles.details}>
      {profile.major ? (
        <InfoRow icon={copy.majorIcon}>
          {copy.majorPrefix} {profile.major}
        </InfoRow>
      ) : null}
      {profile.year ? (
        <InfoRow icon="calendar-outline">{YEAR_LABELS[profile.year]}</InfoRow>
      ) : null}
      {profile.funFact ? (
        <InfoRow icon="sparkles-outline">Fun fact: {profile.funFact}</InfoRow>
      ) : null}

      {profile.goodAt.length > 0 ? (
        <TagGroup title="Good at" tags={profile.goodAt} tone="navy" />
      ) : null}
      {profile.hobbies.length > 0 ? (
        <TagGroup title="Hobbies" tags={profile.hobbies} tone="gold" />
      ) : null}

      {profile.about ? (
        <View style={styles.group}>
          <Text style={styles.groupTitle}>About</Text>
          <Text style={styles.about}>{profile.about}</Text>
        </View>
      ) : null}
    </View>
  );
}

function ratingStat(reputation: Reputation): { value: string; label: string } {
  if (reputation.averageRating !== null) {
    return {
      value: `${reputation.averageRating.toFixed(1)} ★`,
      label:
        reputation.ratingCount === 1
          ? "1 rating"
          : `${reputation.ratingCount} ratings`,
    };
  }
  return {
    value: "New",
    label: reputation.ratingCount > 0 ? "Rating soon" : "No ratings yet",
  };
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View
      style={styles.stat}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Text style={styles.statValue} maxFontSizeMultiplier={1.3}>
        {value}
      </Text>
      <Text style={styles.statLabel} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </View>
  );
}

function InfoRow({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text style={styles.infoText}>{children}</Text>
    </View>
  );
}

function TagGroup({
  title,
  tags,
  tone,
}: {
  title: string;
  tags: string[];
  tone: "navy" | "gold";
}) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.tags}>
        {tags.map((tag) => (
          <View
            key={tag}
            style={[
              styles.tag,
              tone === "gold" ? styles.tagGold : styles.tagNavy,
            ]}
          >
            <Text
              style={[
                styles.tagText,
                tone === "gold" ? styles.tagTextGold : styles.tagTextNavy,
              ]}
            >
              {tag}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xl,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.xl,
    gap: spacing.lg,
    borderRadius: 24,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  identity: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
  },
  avatar: {
    marginBottom: spacing.sm,
  },
  badge: {
    position: "absolute",
    right: 0,
    bottom: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: brand.goldBright,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 28,
    letterSpacing: -0.5,
    lineHeight: 34,
    color: colors.text,
    textAlign: "center",
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  verifiedText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: "center",
    flexShrink: 1,
  },
  stats: {
    width: 112,
  },
  stat: {
    paddingVertical: spacing.sm,
    gap: 2,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.text,
  },
  statLabel: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
  },
  statDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  details: {
    gap: spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  infoText: {
    ...typography.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
    flex: 1,
  },
  group: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  groupTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.chip,
  },
  tagNavy: {
    backgroundColor: colors.primarySoft,
  },
  tagGold: {
    backgroundColor: colors.accentSoft,
  },
  tagText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
  },
  tagTextNavy: {
    color: colors.primary,
  },
  tagTextGold: {
    color: brand.goldInk,
  },
  about: {
    ...typography.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.text,
  },
  empty: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    flex: 1,
  },
});
