import { AuthFooterLink } from "@/components/auth/AuthFooterLink";
import { CodeBoxes } from "@/components/auth/CodeBoxes";
import { Enter } from "@/components/auth/Enter";
import { ResendCodeButton } from "@/components/auth/ResendCodeButton";
import { AuthBackground } from "@/components/AuthBackground";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useVerifyEmailViewModel } from "@/presentation/viewmodels/useVerifyEmailViewModel";
import { formStyles } from "@/ui/formStyles";
import { brand, colors, fonts, spacing, typography } from "@/ui/theme";
import { useShake } from "@/ui/useShake";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Redirect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import Animated from "react-native-reanimated";

export default function VerifyEmailScreen() {
  const vm = useVerifyEmailViewModel();
  const router = useRouter();
  const shake = useShake(vm.failedAttempts);

  if (!vm.email) return <Redirect href="/login" />;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/login");
  }

  const isError = vm.messageTone === "error" && vm.message !== null;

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
        >
          <Enter step={0} style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="mail-unread-outline"
                size={36}
                color={brand.goldBright}
              />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              Check your email
            </Text>
            <Text style={styles.body}>We sent a 6-digit code to</Text>
            <Text
              style={styles.email}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {vm.email}
            </Text>
          </Enter>

          <View style={formStyles.form}>
            {vm.message ? (
              <View style={formStyles.banner} accessibilityLiveRegion="polite">
                <Text style={formStyles.bannerText}>{vm.message}</Text>
              </View>
            ) : null}

            <Enter step={1}>
              <Animated.View style={shake}>
                <CodeBoxes
                  code={vm.code}
                  onChangeCode={vm.setCode}
                  error={isError}
                  editable={!vm.verifying && !vm.verified}
                  accessibilityLabel="Verification code"
                  success={vm.verified}
                />
              </Animated.View>
            </Enter>

            <Enter step={2}>
              <PrimaryButton
                title="Verify"
                variant="gold"
                trailingIcon="checkmark"
                onPress={vm.submit}
                loading={vm.verifying}
              />
            </Enter>

            <Enter step={3}>
              <ResendCodeButton
                label={vm.resendLabel}
                canResend={vm.canResend}
                sending={vm.resending}
                expired={vm.expired}
                onPress={() => void vm.resend()}
              />
            </Enter>

            <Enter step={4}>
              <AuthFooterLink
                question="Wrong email?"
                action="Go back"
                onPress={goBack}
              />
            </Enter>

            <Enter step={5}>
              <Text style={styles.tip}>
                Can't find it? Check your spam folder. The code expires in 10
                minutes.
              </Text>
            </Enter>
          </View>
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
