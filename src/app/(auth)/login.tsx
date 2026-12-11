import { Enter } from "@/components/auth/Enter";
import { AuthBackground } from "@/components/AuthBackground";
import { BrandMark } from "@/components/BrandMark";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField, type TextFieldRef } from "@/components/TextField";
import { useLoginViewModel } from "@/presentation/viewmodels/useLoginViewModel";
import { formStyles } from "@/ui/formStyles";
import { brand, spacing } from "@/ui/theme";
import { useShake } from "@/ui/useShake";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Link, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import Animated from "react-native-reanimated";

export default function LoginScreen() {
  const vm = useLoginViewModel();
  const router = useRouter();
  const message = vm.formError ?? vm.notice;
  const passwordRef = useRef<TextFieldRef>(null);
  const shake = useShake(vm.failedAttempts);

  async function submit() {
    if ((await vm.submit()) === "verify") router.push("/verify");
  }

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
          <Enter step={0} style={formStyles.header}>
            <BrandMark />
            <View style={formStyles.divider} />
            <Text style={formStyles.tagline}>
              Small jobs. Real tips. Your campus.
            </Text>
          </Enter>

          <Animated.View style={[formStyles.form, shake]}>
            {message ? (
              <View style={formStyles.banner}>
                <Text style={formStyles.bannerText}>{message}</Text>
              </View>
            ) : null}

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
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
            </Enter>
            <Enter step={2}>
              <TextField
                ref={passwordRef}
                appearance="dark"
                icon="lock-closed-outline"
                label="Password"
                placeholder="Your password"
                value={vm.password}
                onChangeText={vm.setPassword}
                error={vm.fieldErrors.password}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => void submit()}
              />
            </Enter>

            <Enter step={3} style={styles.forgotRow}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/forgot-password",
                    params: { email: vm.email },
                  })
                }
                accessibilityRole="link"
                hitSlop={spacing.sm}
                style={styles.forgot}
              >
                <Text style={formStyles.footerLink}>Forgot password?</Text>
              </Pressable>
            </Enter>

            <Enter step={4}>
              <PrimaryButton
                title="Sign in"
                variant="gold"
                trailingIcon="arrow-forward"
                onPress={() => void submit()}
                loading={vm.submitting}
              />
            </Enter>

            <Enter step={5} style={formStyles.footer}>
              <View style={formStyles.footerLine} />
              <Link href="/register" asChild>
                <Pressable
                  style={formStyles.footerLinkRow}
                  accessibilityRole="link"
                  hitSlop={spacing.md}
                >
                  <Text style={formStyles.footerText}>New here?</Text>
                  <Text style={formStyles.footerLink}>Create an account</Text>
                </Pressable>
              </Link>
              <View style={formStyles.footerLine} />
            </Enter>

            <Enter step={6} style={formStyles.chip}>
              <Ionicons name="school-outline" size={16} color={brand.mist} />
              <Text style={formStyles.chipText}>
                For Keiser University students and staff
              </Text>
            </Enter>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  forgotRow: {
    marginTop: -spacing.sm,
  },
  forgot: {
    alignSelf: "flex-end",
    minHeight: 44,
    justifyContent: "center",
  },
});
