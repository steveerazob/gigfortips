import { container } from "@/composition/container";
import { sameAvatar, type AvatarChoice } from "@/domain/entities/Avatar";
import {
    PROFILE_LIMITS,
    type Affiliation,
    type PublicProfile,
    type StudentYear,
} from "@/domain/entities/Profile";
import type { ProfileError } from "@/domain/errors/ProfileError";
import { toFieldErrors } from "@/presentation/fieldErrors";
import { gigKeys } from "@/presentation/query/gigQueries";
import {
    myProfileQuery,
    profileKeys,
} from "@/presentation/query/profileQueries";
import { getDomainError } from "@/presentation/query/resultError";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { useToastStore } from "@/presentation/toast/toastStore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    countsOf,
    isDirty,
    loadStateOf,
    newOptions,
    saveErrorMessage,
    toDetails,
    toForm,
    withTag,
    type Form,
    type TagField,
    type TextField,
} from "./editProfileForm";

export function useEditProfileViewModel() {
  const queryClient = useQueryClient();
  const refreshUser = useSessionStore((s) => s.refreshUser);
  const showToast = useToastStore((s) => s.show);
  const query = useQuery(myProfileQuery());

  const [form, setForm] = useState<Form | null>(null);
  const initialRef = useRef<Form | null>(null); // para saber si hay cambios
  const [tagInputs, setTagInputs] = useState<Record<TagField, string>>({
    goodAt: "",
    hobbies: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [avatarOptions, setAvatarOptions] = useState<AvatarChoice[]>([]);

  const affiliation: Affiliation = query.data?.affiliation ?? "student";

  useEffect(() => {
    if (query.data && !initialRef.current) {
      const initial = toForm(query.data);
      initialRef.current = initial;
      setForm(initial);
      setAvatarOptions(newOptions(initial.avatar));
    }
  }, [query.data]);

  const clearError = (field: string) =>
    setFieldErrors(({ [field]: _removed, ...rest }) => rest);

  const setText = useCallback((field: TextField, value: string) => {
    setForm((f) => (f ? { ...f, [field]: value } : f));
    clearError(field);
    setFormError(null);
  }, []);

  const toggleYear = useCallback(
    (year: StudentYear) => {
      if (affiliation !== "student") return;
      void Haptics.selectionAsync();
      setForm((f) => (f ? { ...f, year: f.year === year ? null : year } : f));
      clearError("year");
    },
    [affiliation],
  );

  const chooseAvatar = useCallback((choice: AvatarChoice | null) => {
    void Haptics.selectionAsync();
    setForm((f) => (f ? { ...f, avatar: choice } : f));
    clearError("avatar");
  }, []);

  const shuffleAvatars = useCallback(() => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAvatarOptions(newOptions(form?.avatar ?? null));
  }, [form?.avatar]);

  const setTagInput = useCallback((field: TagField, value: string) => {
    setTagInputs((t) => ({ ...t, [field]: value }));
    clearError(field);
  }, []);

  const addTag = useCallback(
    (field: TagField) => {
      if (!form) return;
      if (form[field].length >= PROFILE_LIMITS.tagsMax) {
        setFieldErrors((e) => ({
          ...e,
          [field]: `Add at most ${PROFILE_LIMITS.tagsMax}.`,
        }));
        return;
      }
      void Haptics.selectionAsync();
      setForm({ ...form, [field]: withTag(form[field], tagInputs[field]) });
      setTagInputs((t) => ({ ...t, [field]: "" }));
    },
    [form, tagInputs],
  );

  const removeTag = useCallback((field: TagField, tag: string) => {
    void Haptics.selectionAsync();
    setForm((f) =>
      f ? { ...f, [field]: f[field].filter((t) => t !== tag) } : f,
    );
  }, []);

  const dirty = isDirty(form, initialRef.current, tagInputs);

  const save = useCallback(async (): Promise<boolean> => {
    if (!form || saving) return false;
    if (!dirty) return true; // nada que guardar

    const complete: Form = {
      ...form,
      goodAt: withTag(form.goodAt, tagInputs.goodAt),
      hobbies: withTag(form.hobbies, tagInputs.hobbies),
    };

    setSaving(true);
    setFormError(null);
    try {
      const result = await container.profiles.updateMine(
        toDetails(complete, affiliation),
      );
      if (result.ok) {
        queryClient.setQueryData(profileKeys.mine(), result.value);
        queryClient.setQueryData(
          profileKeys.detail(result.value.id),
          result.value,
        );
        if (result.value.displayName !== initialRef.current?.displayName) {
          void refreshUser();
          void queryClient.invalidateQueries({ queryKey: gigKeys.all });
        }
        initialRef.current = toForm(result.value);
        void Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        );
        showToast("Profile saved");
        return true;
      }
      const error = result.error;
      if (error.kind === "invalid_input") {
        setFieldErrors(toFieldErrors(error.issues));
      }
      setFormError(saveErrorMessage(error));
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return false;
    } finally {
      setSaving(false);
    }
  }, [
    form,
    saving,
    dirty,
    tagInputs,
    affiliation,
    queryClient,
    showToast,
    refreshUser,
  ]);

  const loadState = loadStateOf(
    form !== null,
    query,
    getDomainError<ProfileError>(query.error)?.kind,
  );

  const preview: PublicProfile | null =
    query.data && form
      ? { ...query.data, ...toDetails(form, affiliation) }
      : null;

  return {
    loadState,
    affiliation,
    form,
    avatarOptions,
    isChosen: (choice: AvatarChoice | null) =>
      form ? sameAvatar(form.avatar, choice) : false,
    tagInputs,
    fieldErrors,
    formError,
    saving,
    dirty,
    preview,
    counts: form ? countsOf(form) : null,
    setText,
    chooseAvatar,
    shuffleAvatars,
    toggleYear,
    setTagInput,
    addTag,
    removeTag,
    save,
    retry: () => void query.refetch(),
  };
}
