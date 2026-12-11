import { AuthFooterLink } from "@/components/auth/AuthFooterLink";
import { CodeBoxes } from "@/components/auth/CodeBoxes";
import { Enter } from "@/components/auth/Enter";
import { ResendCodeButton } from "@/components/auth/ResendCodeButton";
import { AuthBackground } from "@/components/AuthBackground";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField, type TextFieldRef } from "@/components/TextField";
import { useResetPasswordViewModel } from "@/presentation/viewmodels/useResetPasswordViewModel";
import { formStyles } from "@/ui/formStyles";
import { brand, colors, fonts, spacing, typography } from "@/ui/theme";
import { useShake } from "@/ui/useShake";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import Animated from "react-native-reanimated";

export default function ForgotPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const vm = useResetPasswordViewModel(
    typeof params.email === "string" ? params.email : "",
  );
  const shake = useShake(vm.failedAttempts);
  const router = useRouter();
  const passwordRef = useRef<TextFieldRef>(null);

  function backToLogin() {
    if (router.canGoBack()) router.back();
    else router.replace("/login");
  }

  function onCodeChange(value: string) {
    if (vm.setCode(value)) passwordRef.current?.focus();
  }

  const onCodeStep = vm.step === "code";

  return (
    <AuthBackground photo={require("../../../assets/images/campus.jpg")}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={formStyles.screen}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={formStyles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Enter step={0} style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons
                name={onCodeStep ? "mail-unread-outline" : "key-outline"}
                size={36}
                color={brand.goldBright}
              />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              {onCodeStep ? "Check your email" : "Reset your password"}
            </Text>
            {onCodeStep ? (
              <>
                <Text style={styles.body}>
                  If an account exists for this email, we sent a 6-digit code to
                </Text>
                <Text
                  style={styles.email}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                >
                  {vm.email}
                </Text>
              </>
            ) : (
              <Text style={styles.body}>
                Enter your university email and we'll send you a code to choose
                a new password.
              </Text>
            )}
          </Enter>

          <Animated.View style={[formStyles.form, shake]}>
            {vm.message ? (
              <View style={formStyles.banner} accessibilityLiveRegion="polite">
                <Text style={formStyles.bannerText}>{vm.message}</Text>
              </View>
            ) : null}

            {onCodeStep ? (
              <>
                <Enter step={1}>
                  <CodeBoxes
                    code={vm.code}
                    onChangeCode={onCodeChange}
                    error={vm.codeError}
                    editable={!vm.resetting}
                    accessibilityLabel="Reset code"
                  />
                </Enter>

                <Enter step={2}>
                  <TextField
                    ref={passwordRef}
                    appearance="dark"
                    icon="lock-closed-outline"
                    label="New password"
                    placeholder="At least 8 characters"
                    value={vm.newPassword}
                    onChangeText={vm.setNewPassword}
                    error={vm.fieldErrors.password}
                    secureTextEntry
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="go"
                    onSubmitEditing={vm.reset}
                  />
                </Enter>

                <Enter step={3}>
                  <PrimaryButton
                    title="Reset password"
                    variant="gold"
                    trailingIcon="checkmark"
                    onPress={vm.reset}
                    loading={vm.resetting}
                  />
                </Enter>

                <Enter step={4}>
                  <ResendCodeButton
                    label={vm.resendLabel}
                    canResend={vm.canResend}
                    sending={vm.sending}
                    expired={vm.expired}
                    onPress={vm.resend}
                  />
                </Enter>

                <Enter step={5}>
                  <AuthFooterLink
                    question="Wrong email?"
                    action="Change it"
                    onPress={vm.changeEmail}
                  />
                </Enter>

                <Enter step={6}>
                  <Text style={styles.tip}>
                    The code expires in 10 minutes. Changing your password signs
                    you out on your other devices.
                  </Text>
                </Enter>
              </>
            ) : (
              <>
                <Enter step={1}>
                  <TextField
                    appearance="dark"
                    icon="mail-outline"
                    label="Email"
                    placeholder="you@student.keiseruniversity.edu"
                    value={vm.email}
                    onChangeText={vm.setEmail}
                    error={vm.fieldErrors.email}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    returnKeyType="send"
                    onSubmitEditing={vm.sendCode}
                  />
                </Enter>

                <Enter step={2}>
                  <PrimaryButton
                    title="Send code"
                    variant="gold"
                    trailingIcon="arrow-forward"
                    onPress={vm.sendCode}
                    loading={vm.sending}
                  />
                </Enter>

                <Enter step={3}>
                  <AuthFooterLink
                    question="Remembered it?"
                    action="Sign in"
                    onPress={backToLogin}
                  />
                </Enter>
              </>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.surface,
    textAlign: "center",
  },
  body: {
    ...typography.body,
    color: brand.softWhite,
    textAlign: "center",
  },
  email: {
    ...typography.body,
    fontFamily: fonts.semibold,
    color: colors.surface,
    textAlign: "center",
    maxWidth: "100%",
  },
  tip: {
    ...typography.caption,
    color: brand.mist,
    textAlign: "center",
  },
});
