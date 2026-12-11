import { Enter } from "@/components/auth/Enter";
import { AuthBackground } from "@/components/AuthBackground";
import { BrandMark } from "@/components/BrandMark";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField, type TextFieldRef } from "@/components/TextField";
import { useRegisterViewModel } from "@/presentation/viewmodels/useRegisterViewModel";
import { formStyles } from "@/ui/formStyles";
import { spacing } from "@/ui/theme";
import { useShake } from "@/ui/useShake";
import { Link, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useRef } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import Animated from "react-native-reanimated";

export default function RegisterScreen() {
  const vm = useRegisterViewModel();
  const router = useRouter();
  const emailRef = useRef<TextFieldRef>(null);
  const passwordRef = useRef<TextFieldRef>(null);
  const shake = useShake(vm.failedAttempts);

  async function submit() {
    if (await vm.submit()) router.push("/verify");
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
              Join your campus marketplace.
            </Text>
          </Enter>

          <Animated.View style={[formStyles.form, shake]}>
            {vm.formError ? (
              <View style={formStyles.banner}>
                <Text style={formStyles.bannerText}>{vm.formError}</Text>
              </View>
            ) : null}

            <Enter step={1}>
              <TextField
                appearance="dark"
                icon="person-outline"
                label="Name"
                placeholder="First and last name"
                value={vm.displayName}
                onChangeText={vm.setDisplayName}
                error={vm.fieldErrors.displayName}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
            </Enter>
            <Enter step={2}>
              <TextField
                ref={emailRef}
                appearance="dark"
                icon="mail-outline"
                label="University email"
                placeholder="you@student.keiseruniversity.edu"
                hint="We'll send a code to confirm it's yours."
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
            <Enter step={3}>
              <TextField
                ref={passwordRef}
                appearance="dark"
                icon="lock-closed-outline"
                label="Password"
                placeholder="Create a password"
                hint="At least 8 characters."
                value={vm.password}
                onChangeText={vm.setPassword}
                error={vm.fieldErrors.password}
                secureTextEntry
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={() => void submit()}
              />
            </Enter>

            <Enter step={4}>
              <PrimaryButton
                title="Create account"
                variant="gold"
                trailingIcon="arrow-forward"
                onPress={() => void submit()}
                loading={vm.submitting}
              />
            </Enter>

            <Enter step={5} style={formStyles.footer}>
              <View style={formStyles.footerLine} />
              <Link href="/login" replace asChild>
                <Pressable
                  style={formStyles.footerLinkRow}
                  accessibilityRole="link"
                  hitSlop={spacing.md}
                >
                  <Text style={formStyles.footerText}>Have an account?</Text>
                  <Text style={formStyles.footerLink}>Sign in</Text>
                </Pressable>
              </Link>
              <View style={formStyles.footerLine} />
            </Enter>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AuthBackground>
  );
}
