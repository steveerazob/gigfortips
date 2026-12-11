import type { TimelineStep } from "@/presentation/viewmodels/useGigDetailViewModel";
import { brand, colors, fonts, spacing } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

const DOT = 22;

// El trato de un vistazo: publicado → aceptado → hecho (como el seguimiento de
// un pedido). El estado nunca se dice solo con color: cada paso lleva su
// palabra, y el lector de pantalla lee "Accepted, done" o "Done, next".
export function GigTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <View style={styles.list}>
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        const next = steps[index + 1];
        return (
          <View
            key={step.id}
            style={styles.row}
            accessible
            accessibilityLabel={[
              step.label,
              step.detail,
              step.time,
              STATE_LABEL[step.state],
            ]
              .filter(Boolean)
              .join(", ")}
          >
            <View style={styles.rail}>
              <Dot state={step.state} />
              {last ? null : (
                <View
                  style={[
                    styles.line,
                    next?.state === "done" && styles.lineDone,
                  ]}
                />
              )}
            </View>
            <View style={[styles.text, !last && styles.textSpaced]}>
              <View style={styles.titleRow}>
                <Text
                  style={[
                    styles.label,
                    step.state === "upcoming" && styles.labelUpcoming,
                  ]}
                >
                  {step.label}
                </Text>
                {step.time ? (
                  <Text style={styles.time}>{step.time}</Text>
                ) : null}
              </View>
              {step.detail ? (
                <Text style={styles.detail}>{step.detail}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const STATE_LABEL: Record<TimelineStep["state"], string> = {
  done: "done",
  current: "in progress",
  upcoming: "next",
};

function Dot({ state }: { state: TimelineStep["state"] }) {
  if (state === "done") {
    return (
      <View style={[styles.dot, styles.dotDone]}>
        <Ionicons name="checkmark" size={14} color={colors.surface} />
      </View>
    );
  }
  return (
    <View
      style={[
        styles.dot,
        state === "current" ? styles.dotCurrent : styles.dotUpcoming,
      ]}
    >
      {state === "current" ? <View style={styles.dotCore} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 0,
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
  },
  rail: {
    width: DOT,
    alignItems: "center",
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: {
    backgroundColor: colors.primary,
  },
  dotCurrent: {
    borderWidth: 2,
    borderColor: brand.gold,
    backgroundColor: colors.accentSoft,
  },
  dotCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: brand.gold,
  },
  dotUpcoming: {
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: 2,
    backgroundColor: colors.border,
  },
  lineDone: {
    backgroundColor: colors.primary,
  },
  text: {
    flex: 1,
    gap: 2,
    paddingTop: 1,
  },
  textSpaced: {
    paddingBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.text,
    flexShrink: 1,
  },
  labelUpcoming: {
    color: colors.textMuted,
  },
  time: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
  detail: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.textMuted,
  },
});
