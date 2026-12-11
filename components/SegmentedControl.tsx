import {
    colors,
    fonts,
    minTouchSize,
    radius,
    shadows,
    spacing,
} from "@/ui/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Option<T extends string> = { id: T; label: string };

type Props<T extends string> = {
  options: readonly Option<T>[];
  selected: T;
  onSelect: (id: T) => void;
};

const TRACK_PADDING = 4;

export function SegmentedControl<T extends string>({
  options,
  selected,
  onSelect,
}: Props<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.id === selected;
        return (
          <Pressable
            key={option.id}
            onPress={() => onSelect(option.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text
              style={[styles.label, active && styles.labelActive]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    padding: TRACK_PADDING,
    borderRadius: radius.chip,
    backgroundColor: colors.primarySoft,
  },
  segment: {
    flex: 1,
    minHeight: minTouchSize - TRACK_PADDING * 2 + spacing.sm,
    borderRadius: radius.chip,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  segmentActive: {
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.primary,
  },
});
