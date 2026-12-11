import { DangerButton } from "@/components/gig/DangerButton";
import { Notice } from "@/components/Notice";
import { PressableScale } from "@/components/PressableScale";
import type {
    BackOutCopy,
    BackOutOutcome,
    BackOutRequest,
} from "@/presentation/viewmodels/backOutCopy";
import { brand, colors, fonts, radius, spacing, typography } from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const HIDDEN_OFFSET = 560;
const CLOSE_MS = 220;

type Props = {
  copy: BackOutCopy;
  error: string | null;
  onConfirm: (request: BackOutRequest) => Promise<BackOutOutcome>;
  onClose: (done: boolean) => void;
};

export function BackOutSheet({ copy, error, onConfirm, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const offset = useSharedValue(HIDDEN_OFFSET);
  const scrim = useSharedValue(0);

  useEffect(() => {
    offset.value = withSpring(0, { damping: 22, stiffness: 220, mass: 0.8 });
    scrim.value = withTiming(1, { duration: 200 });
  }, [offset, scrim]);

  function close(done: boolean) {
    if (closing) return;
    setClosing(true);
    scrim.value = withTiming(0, { duration: CLOSE_MS - 40 });
    offset.value = withTiming(HIDDEN_OFFSET, { duration: CLOSE_MS });
    setTimeout(() => onClose(done), CLOSE_MS);
  }

  function dismiss() {
    if (!sending) close(false);
  }

  async function confirm() {
    const option = selected === null ? null : copy.options[selected];
    if (!option || sending) return;
    setSending(true);
    const outcome = await onConfirm(option.request);
    setSending(false);
    if (outcome !== "failed") close(outcome === "done");
  }

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.value }));

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={dismiss}
    >
      <Animated.View style={[styles.scrim, scrimStyle]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel={copy.keepLabel}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + spacing.xl },
          sheetStyle,
        ]}
        accessibilityViewIsModal
      >
        <View style={styles.handle} />
        <Text style={styles.title} accessibilityRole="header">
          {copy.title}
        </Text>
        <Text style={styles.body}>{copy.body}</Text>

        <View style={styles.options} accessibilityRole="radiogroup">
          {copy.options.map((option, index) => {
            const checked = selected === index;
            return (
              <PressableScale
                key={option.request.reason}
                onPress={() => setSelected(index)}
                disabled={sending}
                haptic="select"
                accessibilityRole="radio"
                accessibilityState={{ checked, disabled: sending }}
                style={[styles.option, checked && styles.optionChecked]}
              >
                <Ionicons
                  name={checked ? "radio-button-on" : "radio-button-off"}
                  size={22}
                  color={checked ? colors.primary : colors.textFaint}
                />
                <Text
                  style={[styles.optionText, checked && styles.optionTextOn]}
                >
                  {option.label}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        {copy.warning ? (
          <Notice
            icon="information-circle-outline"
            text={copy.warning}
            style={styles.flush}
          />
        ) : null}

        {error ? (
          <View style={styles.errorRow} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={16} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <DangerButton
            title={copy.confirmLabel}
            onPress={() => void confirm()}
            loading={sending}
            disabled={selected === null}
          />
          <Pressable
            onPress={dismiss}
            disabled={sending}
            accessibilityRole="button"
            hitSlop={spacing.sm}
            style={styles.secondary}
          >
            <Text style={styles.secondaryText}>{copy.keepLabel}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: brand.scrimLight,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.heading,
    fontFamily: fonts.bold,
    color: colors.text,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
  options: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionChecked: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionText: {
    ...typography.subheading,
    fontFamily: fonts.medium,
    color: colors.textBody,
    flexShrink: 1,
  },
  optionTextOn: {
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  flush: {
    marginHorizontal: 0,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    flexShrink: 1,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  secondary: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    ...typography.subheading,
    color: colors.primary,
  },
});
