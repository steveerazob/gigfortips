import { SkeletonPulse } from "@/components/SkeletonPulse";
import {
    type Stat,
    type StatsState,
} from "@/presentation/viewmodels/useAccountViewModel";
import { formatMoney } from "@/ui/format";
import {
    colors,
    fonts,
    radius,
    shadows,
    spacing,
    typography,
} from "@/ui/theme";
import { useCountUp } from "@/ui/useCountUp";
import { Pressable, StyleSheet, Text, View } from "react-native";

// Mientras carga: las mismas tres etiquetas, con huecos en lugar de números.
const PLACEHOLDER_STATS: Stat[] = [
  { id: "earned", label: "Earned", value: "", count: 0 },
  { id: "done", label: "Gigs done", value: "", count: 0 },
  { id: "posted", label: "Posted", value: "", count: 0 },
];

// El número cuenta desde 0 al aparecer (useCountUp). Mientras cuenta muestra
// pasos enteros ($1, $2…); al llegar, el valor exacto ("$5.50").
function StatValue({ stat }: { stat: Stat }) {
  const shown = useCountUp(stat.count);
  const done = shown === stat.count;
  let text = stat.value;
  if (!done)
    text = stat.id === "earned" ? formatMoney(shown * 100) : String(shown);
  return (
    <Text
      style={[styles.statValue, stat.id === "earned" && styles.money]}
      numberOfLines={1}
      adjustsFontSizeToFit
      maxFontSizeMultiplier={1.3}
    >
      {text}
    </Text>
  );
}

// Tres números con el MISMO formato. Mientras carga, la tarjeta conserva su forma
// (no salta nada al llegar los datos). Si falla, el resto del perfil sigue útil.
export function StatsCard({
  state,
  stats,
  onRetry,
}: {
  state: StatsState;
  stats: Stat[] | null;
  onRetry: () => void;
}) {
  if (state === "unavailable") {
    return (
      <View style={[styles.card, styles.statsError]}>
        <Text style={styles.statsErrorText}>Couldn't load your stats.</Text>
        <Pressable
          onPress={onRetry}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Try loading your stats again"
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      style={[styles.card, styles.statsRow]}
      accessible={state === "loading"}
      accessibilityLabel={
        state === "loading" ? "Loading your stats" : undefined
      }
    >
      {(stats ?? PLACEHOLDER_STATS).map((stat, index) => (
        <View
          key={stat.id}
          style={[styles.statCell, index > 0 && styles.statDivider]}
          accessible={state === "ready"}
          accessibilityLabel={
            state === "ready" ? `${stat.label}: ${stat.value}` : undefined
          }
        >
          {state === "ready" ? (
            <StatValue stat={stat} />
          ) : (
            <SkeletonPulse style={styles.statBone} />
          )}
          <Text style={styles.statLabel} maxFontSizeMultiplier={1.3}>
            {stat.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // ---- Tarjetas ----
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    overflow: "hidden",
    ...shadows.card,
  },
  statsRow: {
    flexDirection: "row",
    paddingVertical: spacing.lg,
  },
  statCell: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  statDivider: {
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.border,
  },
  statValue: {
    fontVariant: ["tabular-nums"], // dígitos del mismo ancho: el número no tiembla al cambiar
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.text,
  },
  money: {
    color: colors.money,
  },
  statBone: {
    width: 56,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.skeleton,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  statsError: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
    gap: spacing.md,
  },
  statsErrorText: {
    ...typography.body,
    color: colors.textMuted,
    flexShrink: 1,
  },
  retryText: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.primary,
  },
});
