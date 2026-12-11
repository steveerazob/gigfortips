import { GigBackOutLink } from "@/components/gig/GigBackOutLink";
import { GigPeople } from "@/components/gig/GigPeople";
import { GigRatingSection } from "@/components/gig/GigRatingSection";
import { GigTimeline } from "@/components/gig/GigTimeline";
import { StatusPill } from "@/components/gig/StatusPill";
import { Notice } from "@/components/Notice";
import type { Gig } from "@/domain/entities/Gig";
import type {
    GigDetailView,
    StatusTone,
    TimelineStep,
} from "@/presentation/viewmodels/useGigDetailViewModel";
import type { GigRatingView } from "@/presentation/viewmodels/useGigRating";
import { formatMoney, timeAgo } from "@/ui/format";
import { colors, fonts, spacing, typography } from "@/ui/theme";
import { StyleSheet, Text, View } from "react-native";

type DetailsProps = {
  gig: Gig;
  categoryLabel: string;
  statusLabel: string;
  statusDetail: string;
  statusTone: StatusTone;
  timeline: TimelineStep[];
  backOut: GigDetailView["backOut"];
  rating: GigRatingView | null; // null = no se puede calificar (todavía)
  notice: string | null;
  onBackOut: () => void;
  onEmailContact: () => void;
  onOpenProfile: (userId: string) => void;
};

export function GigDetails({
  gig,
  categoryLabel,
  statusLabel,
  statusDetail,
  statusTone,
  timeline,
  backOut,
  rating,
  notice,
  onBackOut,
  onEmailContact,
  onOpenProfile,
}: DetailsProps) {
  const description = gig.description.trim();

  return (
    <View style={styles.details}>
      {notice ? (
        <Notice
          icon="cloud-offline-outline"
          text={notice}
          style={styles.flush}
        />
      ) : null}

      {/* Encabezado: categoría, título y propina. Jerarquía clara (Kaur cap. 7). */}
      <View style={styles.hero}>
        <Text style={styles.meta}>
          {categoryLabel.toUpperCase()} · {timeAgo(gig.createdAt)}
        </Text>
        <Text style={styles.title} accessibilityRole="header">
          {gig.title}
        </Text>
        <View style={styles.priceRow}>
          <Text
            style={styles.price}
            accessibilityLabel={`Pays a ${formatMoney(gig.priceCents)} tip`}
          >
            {formatMoney(gig.priceCents)}{" "}
            <Text style={styles.priceUnit}>tip</Text>
          </Text>
          <StatusPill label={statusLabel} tone={statusTone} />
        </View>
        <Text style={styles.statusDetail}>{statusDetail}</Text>
      </View>

      <View style={styles.divider} />

      {/* Cómo va el trato, paso a paso */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Progress
        </Text>
        <GigTimeline steps={timeline} />
      </View>

      {backOut ? (
        <GigBackOutLink
          prompt={backOut.prompt}
          label={backOut.label}
          onPress={onBackOut}
        />
      ) : null}

      {rating ? <GigRatingSection rating={rating} /> : null}

      <View style={styles.divider} />

      {/* Personas: tocar a alguien abre su perfil público */}
      <GigPeople
        gig={gig}
        onEmailContact={onEmailContact}
        onOpenProfile={onOpenProfile}
      />

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About this gig</Text>
        <Text style={description ? styles.description : styles.muted}>
          {description || "The student who posted this didn't add details."}
        </Text>
      </View>

      {/* Un consejo tranquilo, sobre marfil (el acento cálido). */}
      <Notice
        tone="warm"
        icon="shield-checkmark-outline"
        text="Meet in a public place on campus, and agree on the details before you start."
        style={styles.flush}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  details: {
    gap: spacing.xl,
  },
  flush: {
    marginHorizontal: 0, // la pantalla ya tiene margen
  },
  hero: {
    gap: spacing.sm,
  },
  meta: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1.2,
    color: colors.textMuted,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 31,
    letterSpacing: -0.5,
    color: colors.text,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  price: {
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.money,
  },
  priceUnit: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.textMuted,
  },
  statusDetail: {
    ...typography.body,
    color: colors.textMuted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.text,
  },
  description: {
    ...typography.body,
    lineHeight: 23,
    color: colors.textBody,
  },
  muted: {
    ...typography.body,
    color: colors.textMuted,
    fontStyle: "italic",
  },
});
