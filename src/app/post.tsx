import { GigCard } from "@/components/GigCard";
import { Notice } from "@/components/Notice";
import { SectionTitle } from "@/components/post/FormParts";
import { PostComposer } from "@/components/post/PostComposer";
import { postLayout } from "@/components/post/postLayout";
import { CategorySection, PriceSection } from "@/components/post/PostSections";
import { PostTopBar } from "@/components/post/PostTopBar";
import { RestoredDraftBanner } from "@/components/post/RestoredDraftBanner";
import { PrimaryButton } from "@/components/PrimaryButton";
import { usePostGigViewModel } from "@/presentation/viewmodels/usePostGigViewModel";
import { colors, maxWidths, spacing, typography } from "@/ui/theme";
import { useKeyboardVisible } from "@/ui/useKeyboardVisible";
import { useScrolledPast } from "@/ui/useScrolledPast";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Field = "title" | "details" | "price" | null;

const SCROLLED_THRESHOLD = 4;
const NOOP = () => {};

export default function PostGigScreen() {
  const vm = usePostGigViewModel();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const keyboardVisible = useKeyboardVisible();
  const [focused, setFocused] = useState<Field>(null);

  const { scrolled, onScroll } = useScrolledPast(SCROLLED_THRESHOLD);

  const { compact, showFooter, bottomInset, topPadding } = postLayout(
    height,
    keyboardVisible,
    insets,
  );
  const composerFocused = focused === "title" || focused === "details";

  async function onSubmit() {
    if (await vm.submit()) router.back();
  }

  const submitButton = (
    <PrimaryButton
      title={vm.submitLabel}
      trailingIcon="arrow-up"
      onPress={() => void onSubmit()}
      loading={vm.submitting}
    />
  );

  return (
    <KeyboardAvoidingView
      style={[
        styles.screen,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <StatusBar style="dark" />

      <PostTopBar
        scrolled={scrolled}
        paddingTop={topPadding}
        draftSaved={vm.draftSaved}
        onClose={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          !showFooter && { paddingBottom: bottomInset + spacing.lg },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.column}>
          <View style={styles.hero}>
            <Text style={styles.question} accessibilityRole="header">
              What do you need help with?
            </Text>
            <Text style={styles.subtitle}>
              A clear title and a few details get your gig accepted faster.
            </Text>
          </View>

          {vm.restored ? (
            <RestoredDraftBanner onDiscard={vm.discardDraft} />
          ) : null}

          {vm.formError ? (
            <Notice
              icon="alert-circle-outline"
              text={vm.formError}
              style={styles.flush}
            />
          ) : null}

          <PostComposer
            title={vm.draft.title}
            description={vm.draft.description}
            titleCount={vm.titleCount}
            descriptionCount={vm.descriptionCount}
            titleError={vm.fieldErrors.title}
            descriptionError={vm.fieldErrors.description}
            focused={composerFocused}
            onChangeTitle={vm.setTitle}
            onChangeDescription={vm.setDescription}
            onFocusField={setFocused}
          />

          <CategorySection vm={vm} />

          <PriceSection
            vm={vm}
            focused={focused === "price"}
            onFocusChange={(on) => setFocused(on ? "price" : null)}
          />

          <View style={styles.section}>
            <SectionTitle
              title="Preview"
              hint="How students will see it in the feed."
            />
            <View
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <GigCard
                gig={vm.previewGig}
                categoryLabel={vm.previewCategoryLabel}
                onPress={NOOP}
              />
            </View>
          </View>

          <Notice
            icon="school-outline"
            text="Keep it real-world: no homework, essays or exam help."
            style={styles.flush}
          />

          {compact ? submitButton : null}
        </View>
      </ScrollView>

      {showFooter ? (
        <View
          style={[styles.footer, { paddingBottom: bottomInset + spacing.md }]}
        >
          <View style={styles.footerColumn}>{submitButton}</View>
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
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  column: {
    width: "100%",
    maxWidth: maxWidths.form,
    alignSelf: "center",
    gap: spacing.xxl,
  },
  flush: {
    marginHorizontal: 0,
  },
  hero: {
    gap: spacing.sm,
    marginBottom: -spacing.md,
  },
  question: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.md,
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
