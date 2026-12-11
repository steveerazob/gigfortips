import { CONTENT_MAX_WIDTH } from "@/components/gig/gigLayout";
import type { Gig } from "@/domain/entities/Gig";
import { formatMoney } from "@/ui/format";
import { colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  gig: Gig;
  error: string | null;
  bottomInset: number;
  children: ReactNode; // el botón de la acción (o el aviso de "en cola")
};

// Barra fija abajo (patrón de Airbnb): la propina y la acción, siempre a la vista.
export function GigActionBar({ gig, error, bottomInset, children }: Props) {
  return (
    <View style={[styles.footer, { paddingBottom: bottomInset + spacing.md }]}>
      <View style={[styles.column, styles.footerColumn]}>
        {error ? (
          <View style={styles.errorRow} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={16} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
        <View style={styles.footerRow}>
          <View style={styles.footerPrice}>
            <Text style={styles.footerAmount}>
              {formatMoney(gig.priceCents)} tip
            </Text>
            <Text style={styles.footerFrom} numberOfLines={1}>
              {gig.isMine ? "You're paying" : `From ${gig.ownerName}`}
            </Text>
          </View>
          <View style={styles.footerAction}>{children}</View>
        </View>
      </View>
    </View>
  );
}

// "Mark as done" en cola sin red: en lugar del botón, se dice que quedó
// guardado. Mismo alto que un botón, para que la barra no salte.
export function QueuedNotice({ text }: { text: string }) {
  return (
    <View style={styles.queued} accessibilityLiveRegion="polite">
      <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
      <Text style={styles.queuedText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Columna centrada con ancho máximo: igual de cómoda en vertical y en horizontal.
  column: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerColumn: {
    gap: spacing.sm,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  footerPrice: {
    flexShrink: 1,
  },
  footerAmount: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
  },
  footerFrom: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.textMuted,
  },
  footerAction: {
    flex: 1,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    color: colors.danger,
    flexShrink: 1,
  },
  // "Mark as done" en cola: mismo alto que un botón, para que la barra no salte.
  queued: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.button,
    backgroundColor: colors.primarySoft,
  },
  queuedText: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.primary,
    flexShrink: 1,
  },
});
