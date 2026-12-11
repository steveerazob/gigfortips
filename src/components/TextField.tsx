import {
    brand,
    colors,
    fonts,
    minTouchSize,
    motion,
    radius,
    spacing,
    typography,
} from "@/ui/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
    useEffect,
    useState,
    type ComponentProps,
    type ComponentRef,
    type Ref,
} from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from "react-native";
import Animated, {
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

type IconName = ComponentProps<typeof Ionicons>["name"];

export type TextFieldRef = ComponentRef<typeof TextInput>;

type Props = TextInputProps & {
  label: string;
  hint?: string;
  error?: string;
  icon?: IconName;
  appearance?: "light" | "dark";
  ref?: Ref<TextFieldRef>;
};

const EYE_HIT_SLOP = 14;

const ICON_COLORS = {
  light: {
    muted: colors.textMuted,
    placeholder: colors.textMuted,
    accent: colors.primary,
    resting: colors.textMuted,
    error: colors.danger,
    border: colors.border,
    borderFocused: colors.primary,
  },
  dark: {
    muted: brand.mist,
    placeholder: brand.placeholder,
    accent: brand.goldBright,
    resting: brand.gold,
    error: brand.coral,
    border: brand.line,
    borderFocused: brand.goldBright,
  },
} as const;

type Palette = (typeof ICON_COLORS)[keyof typeof ICON_COLORS];
type Styles = typeof light | typeof dark;

function PasswordToggle({
  revealed,
  onToggle,
  color,
}: {
  revealed: boolean;
  onToggle: () => void;
  color: string;
}) {
  return (
    <Pressable
      onPress={onToggle}
      hitSlop={EYE_HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={revealed ? "Hide password" : "Show password"}
    >
      <Ionicons
        name={revealed ? "eye-off-outline" : "eye-outline"}
        size={20}
        color={color}
      />
    </Pressable>
  );
}

function FieldMessage({
  error,
  hint,
  palette,
  t,
}: {
  error?: string;
  hint?: string;
  palette: Palette;
  t: Styles;
}) {
  if (error) {
    return (
      <View style={base.messageRow}>
        <Ionicons name="alert-circle" size={16} color={palette.error} />
        <Text style={[base.errorText, t.errorText]}>{error}</Text>
      </View>
    );
  }
  if (hint) return <Text style={[base.hint, t.hint]}>{hint}</Text>;
  return null;
}

export function TextField({
  ref,
  label,
  hint,
  error,
  icon,
  appearance = "light",
  secureTextEntry,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const t = STYLES[appearance];
  const palette = ICON_COLORS[appearance];
  const isPassword = secureTextEntry === true;

  const focus = useSharedValue(0);
  useEffect(() => {
    focus.value = withTiming(focused ? 1 : 0, { duration: motion.fast });
  }, [focused, focus]);
  const errorColor = error ? palette.error : null;
  const { border, borderFocused } = palette;
  const borderStyle = useAnimatedStyle(() => ({
    borderColor:
      errorColor ??
      interpolateColor(focus.value, [0, 1], [border, borderFocused]),
  }));

  return (
    <View style={base.container}>
      <Text style={[base.label, t.label]}>{label}</Text>

      <Animated.View style={[base.field, t.field, borderStyle]}>
        {icon ? (
          <Ionicons
            name={icon}
            size={20}
            color={focused ? palette.accent : palette.resting}
          />
        ) : null}

        <TextInput
          ref={ref}
          disableFullscreenUI
          {...inputProps}
          secureTextEntry={isPassword && !revealed}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={palette.placeholder}
          selectionColor={palette.accent}
          cursorColor={palette.accent}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[base.input, t.input, style]}
        />

        {isPassword ? (
          <PasswordToggle
            revealed={revealed}
            onToggle={() => setRevealed((v) => !v)}
            color={palette.muted}
          />
        ) : null}
      </Animated.View>

      <FieldMessage error={error} hint={hint} palette={palette} t={t} />
    </View>
  );
}

const base = StyleSheet.create({
  container: { gap: spacing.xs },
  label: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: minTouchSize + spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderRadius: radius.button,
    gap: spacing.md,
  },
  input: {
    ...typography.body,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  messageRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  errorText: {
    ...typography.caption,
    fontFamily: fonts.semibold,
    flexShrink: 1,
  },
  hint: { ...typography.caption },
});

const light = StyleSheet.create({
  label: { color: colors.textMuted },
  field: { backgroundColor: colors.surface },
  input: { color: colors.text },
  errorText: { color: colors.danger },
  hint: { color: colors.textMuted },
});

const dark = StyleSheet.create({
  label: { color: brand.mist },
  field: { backgroundColor: brand.navyRaised },
  input: { color: brand.ivory },
  errorText: { color: brand.coral },
  hint: { color: brand.mist },
});

const STYLES = { light, dark };
