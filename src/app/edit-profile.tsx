import { PrimaryButton } from "@/components/PrimaryButton";
import { EditProfileForm } from "@/components/profile/EditProfileForm";
import { StateMessage } from "@/components/StateMessage";
import { useEditProfileViewModel } from "@/presentation/viewmodels/useEditProfileViewModel";
import { colors, maxWidths, spacing, typography } from "@/ui/theme";
import { useKeyboardVisible } from "@/ui/useKeyboardVisible";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const vm = useEditProfileViewModel();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();

  // Dibujar 12 avatares cuesta. Si se dibujan al abrir, la pantalla tarda en
  // aparecer: primero se abre (la animación dura unos 300 ms) y DESPUÉS se
  // dibujan. Mientras tanto, círculos grises con la misma forma.
  const [avatarsReady, setAvatarsReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setAvatarsReady(true), 320);
    return () => clearTimeout(timer); // lifecycle disposal
  }, []);

  // Cerrar con cambios sin guardar: se pregunta (perder lo escrito es caro).
  function close() {
    if (!vm.dirty) {
      router.back();
      return;
    }
    Alert.alert("Discard your changes?", "Your profile won't be updated.", [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: () => router.back() },
    ]);
  }

  async function save() {
    if (await vm.save()) router.back();
  }

  let body;
  if (vm.loadState === "loading") {
    body = (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  } else if (vm.loadState === "offline") {
    body = (
      <StateMessage
        icon="cloud-offline-outline"
        title="You're offline"
        body="Connect to the internet to edit your profile."
        actionLabel="Try again"
        onAction={vm.retry}
      />
    );
  } else if (vm.loadState === "error" || !vm.form || !vm.counts) {
    body = (
      <StateMessage
        icon="alert-circle-outline"
        title="Can't load your profile"
        body="Please try again."
        actionLabel="Try again"
        onAction={vm.retry}
      />
    );
  } else {
    body = (
      <EditProfileForm
        vm={vm}
        form={vm.form}
        counts={vm.counts}
        avatarsReady={avatarsReady}
      />
    );
  }

  const showFooter = vm.loadState === "ready" && !keyboardVisible;

  return (
    <KeyboardAvoidingView
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="dark" />
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={close}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={styles.closeButton}
        >
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Edit profile</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          !showFooter && { paddingBottom: insets.bottom + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {body}
      </ScrollView>

      {showFooter ? (
        <View
          style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
        >
          <View style={styles.footerColumn}>
            <PrimaryButton
              title="Save profile"
              trailingIcon="checkmark"
              onPress={() => void save()}
              loading={vm.saving}
            />
          </View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  topTitle: {
    ...typography.subheading,
    color: colors.text,
  },
  topSpacer: {
    width: 40,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  loading: {
    paddingVertical: spacing.xxl * 2,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerColumn: {
    width: "100%",
    maxWidth: maxWidths.form,
    alignSelf: "center",
  },
});
