import { Notice } from "@/components/Notice";
import { AccountTypeRow } from "@/components/profile/AccountTypeRow";
import { AvatarPicker } from "@/components/profile/AvatarPicker";
import { TagEditor } from "@/components/profile/TagEditor";
import { YearPicker } from "@/components/profile/YearPicker";
import { AFFILIATION_COPY, ProfileView } from "@/components/ProfileView";
import { TextField } from "@/components/TextField";
import { PROFILE_LIMITS, type Affiliation } from "@/domain/entities/Profile";
import type { useEditProfileViewModel } from "@/presentation/viewmodels/useEditProfileViewModel";
import { colors, maxWidths, spacing, typography } from "@/ui/theme";
import { StyleSheet, Text, View } from "react-native";

type EditProfileViewModel = ReturnType<typeof useEditProfileViewModel>;

// Lo que el formulario dice distinto a un estudiante y a alguien del staff.
// Una tabla en vez de un "isStaff ? :" por cada texto.
const FORM_COPY: Record<
  Affiliation,
  {
    majorLabel: string;
    majorPlaceholder: string;
    goodAtHint: string;
    hobbiesHint: string;
  }
> = {
  student: {
    majorLabel: "Major or program",
    majorPlaceholder: "e.g. Software Engineering",
    goodAtHint: "Skills students can count on you for.",
    hobbiesHint: "What you enjoy outside class.",
  },
  staff: {
    majorLabel: "Department",
    majorPlaceholder: "e.g. Computer Science",
    goodAtHint: "Skills you're happy to help with.",
    hobbiesHint: "What you enjoy outside work.",
  },
};

type Props = {
  vm: EditProfileViewModel;
  form: NonNullable<EditProfileViewModel["form"]>;
  counts: NonNullable<EditProfileViewModel["counts"]>;
  avatarsReady: boolean; // los avatares se dibujan después de abrir (ver la pantalla)
};

// El formulario del perfil, ya cargado. La pantalla decide CUÁNDO mostrarlo;
// aquí solo se arma, campo por campo, en el orden en que se ve.
export function EditProfileForm({ vm, form, counts, avatarsReady }: Props) {
  const text = FORM_COPY[vm.affiliation];

  return (
    <View style={styles.column}>
      <View style={styles.hero}>
        <Text style={styles.title} accessibilityRole="header">
          Your public profile
        </Text>
        <Text style={styles.subtitle}>
          Help students get to know you. Everything here is optional, and your
          email is never shown.
        </Text>
      </View>

      {/* Tu nombre, como se ve en tus gigs. Por ejemplo, de "Mario" a "Mario Lopez". */}
      <TextField
        icon="person-outline"
        label="Name"
        placeholder="First and last name"
        hint={counts.displayName}
        value={form.displayName}
        onChangeText={(v) => vm.setText("displayName", v)}
        error={vm.fieldErrors.displayName}
        maxLength={PROFILE_LIMITS.nameMax}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />

      <AvatarPicker
        initialsName={vm.preview?.displayName ?? ""}
        options={vm.avatarOptions}
        ready={avatarsReady}
        isChosen={vm.isChosen}
        onChoose={vm.chooseAvatar}
        onShuffle={vm.shuffleAvatars}
        error={vm.fieldErrors.avatar}
      />

      <AccountTypeRow affiliation={vm.affiliation} />

      {vm.formError ? (
        <Notice
          icon="alert-circle-outline"
          text={vm.formError}
          style={styles.flush}
        />
      ) : null}

      <TextField
        icon={AFFILIATION_COPY[vm.affiliation].majorIcon}
        label={text.majorLabel}
        placeholder={text.majorPlaceholder}
        hint={counts.major}
        value={form.major}
        onChangeText={(v) => vm.setText("major", v)}
        error={vm.fieldErrors.major}
        maxLength={PROFILE_LIMITS.majorMax}
        autoCapitalize="words"
      />

      {/* El año solo existe para estudiantes */}
      {vm.affiliation === "staff" ? null : (
        <YearPicker
          value={form.year}
          error={vm.fieldErrors.year}
          onToggle={vm.toggleYear}
        />
      )}

      <TagEditor
        label="Good at"
        hint={text.goodAtHint}
        placeholder="e.g. Photoshop"
        tags={form.goodAt}
        input={vm.tagInputs.goodAt}
        error={vm.fieldErrors.goodAt}
        onChangeInput={(v) => vm.setTagInput("goodAt", v)}
        onAdd={() => vm.addTag("goodAt")}
        onRemove={(tag) => vm.removeTag("goodAt", tag)}
      />

      <TagEditor
        label="Hobbies"
        hint={text.hobbiesHint}
        placeholder="e.g. Soccer"
        tags={form.hobbies}
        input={vm.tagInputs.hobbies}
        error={vm.fieldErrors.hobbies}
        onChangeInput={(v) => vm.setTagInput("hobbies", v)}
        onAdd={() => vm.addTag("hobbies")}
        onRemove={(tag) => vm.removeTag("hobbies", tag)}
      />

      <TextField
        icon="sparkles-outline"
        label="Fun fact"
        placeholder="e.g. I've visited 12 countries"
        hint={counts.funFact}
        value={form.funFact}
        onChangeText={(v) => vm.setText("funFact", v)}
        error={vm.fieldErrors.funFact}
        maxLength={PROFILE_LIMITS.funFactMax}
      />

      <TextField
        label="About you"
        placeholder="A few words about you."
        hint={counts.about}
        value={form.about}
        onChangeText={(v) => vm.setText("about", v)}
        error={vm.fieldErrors.about}
        maxLength={PROFILE_LIMITS.aboutMax}
        multiline
        textAlignVertical="top"
        style={styles.about}
      />

      {vm.preview ? (
        <View style={styles.section}>
          <Text style={styles.previewTitle}>Preview</Text>
          <Text style={styles.hint}>How other students will see you.</Text>
          <View style={styles.previewBox}>
            <ProfileView profile={vm.preview} isMe />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    width: "100%",
    maxWidth: maxWidths.form,
    alignSelf: "center",
    gap: spacing.xl,
  },
  flush: {
    marginHorizontal: 0,
  },
  hero: {
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.sm,
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
  },
  about: {
    minHeight: 112,
    paddingTop: spacing.md,
  },
  previewTitle: {
    ...typography.heading,
    color: colors.text,
  },
  previewBox: {
    marginTop: spacing.sm,
  },
});
