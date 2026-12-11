import { container } from "@/composition/container";
import { VERIFICATION_CODE_LENGTH } from "@/domain/entities/EmailVerification";
import type { VerificationError } from "@/domain/errors/VerificationError";
import { usePendingVerificationStore } from "@/presentation/auth/pendingVerificationStore";
import { useSessionStore } from "@/presentation/session/sessionStore";
import { formatCountdown } from "@/ui/format";
import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_COOLDOWN_SECONDS = 60;
const TOO_SOON_WAIT_SECONDS = 30;

function verificationMessage(error: VerificationError): string | null {
  switch (error.kind) {
    case "invalid_code_format":
      return "Enter the 6-digit code from the email.";
    case "code_invalid":
      return "That code isn't right. Check the email and try again.";
    case "code_expired":
      return "This code has expired. Ask for a new one below.";
    case "resend_too_soon":
      return "Wait a moment before asking for a new code.";
    case "already_verified":
      return "This email is already verified. Go back and sign in.";
    case "invalid_credentials":
      return "We couldn't confirm your account. Go back and sign in again.";
    case "too_many_attempts":
      return "Too many tries. Wait a minute and try again.";
    case "unavailable":
      return "Can't reach GigForTips. Check your connection and try again.";
    case "unexpected":
      return "Something went wrong. Please try again.";
  }
}

const SUCCESS_PAUSE_MS = 600;

export function useVerifyEmailViewModel() {
  const pending = usePendingVerificationStore((s) => s.pending);
  const signIn = useSessionStore((s) => s.signIn);

  const [code, setCodeState] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"error" | "info">("error");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [expired, setExpired] = useState(false);
  const [resendIn, setResendIn] = useState(
    () => pending?.resendAfterSeconds ?? 0,
  );
  const busyRef = useRef(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => () => usePendingVerificationStore.getState().clear(), []);

  const showError = useCallback((error: VerificationError) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setFailedAttempts((n) => n + 1);
    setMessageTone("error");
    setMessage(verificationMessage(error));
    if (error.kind === "code_expired") setExpired(true);
  }, []);

  const verify = useCallback(
    async (value: string) => {
      if (!pending || busyRef.current) return;
      busyRef.current = true;
      setVerifying(true);
      setMessage(null);
      try {
        const result = await container.auth.verifyEmail({
          email: pending.email,
          password: pending.password,
          code: value,
        });
        if (result.ok) {
          void Haptics.notificationAsync(
            Haptics.NotificationFeedbackType.Success,
          );
          setVerified(true);
          const user = result.value;
          setTimeout(() => {
            usePendingVerificationStore.getState().clear();
            signIn(user);
          }, SUCCESS_PAUSE_MS);
          return;
        }
        setCodeState("");
        showError(result.error);
      } finally {
        busyRef.current = false;
        setVerifying(false);
      }
    },
    [pending, signIn, showError],
  );

  const setCode = useCallback(
    (value: string) => {
      const digits = value
        .replace(/\D/g, "")
        .slice(0, VERIFICATION_CODE_LENGTH);
      setCodeState(digits);
      if (messageTone === "error" && !expired) setMessage(null);
      if (digits.length === VERIFICATION_CODE_LENGTH) void verify(digits);
    },
    [verify, messageTone, expired],
  );

  const submit = useCallback(() => {
    void verify(code);
  }, [verify, code]);

  const resend = useCallback(async () => {
    if (!pending || resendIn > 0 || resending) return;
    setResending(true);
    setMessage(null);
    try {
      const result = await container.auth.resendCode({
        email: pending.email,
        password: pending.password,
      });
      if (result.ok) {
        setExpired(false);
        setCodeState("");
        setResendIn(
          result.value.resendAfterSeconds || DEFAULT_COOLDOWN_SECONDS,
        );
        setMessageTone("info");
        setMessage("We sent a new code. Check your email.");
        return;
      }
      if (result.error.kind === "resend_too_soon") {
        setResendIn(TOO_SOON_WAIT_SECONDS);
      }
      showError(result.error);
    } finally {
      setResending(false);
    }
  }, [pending, resendIn, resending, showError]);

  return {
    email: pending?.email ?? null,
    code,
    setCode,
    submit,
    verifying,
    message,
    messageTone,
    expired,
    failedAttempts,
    verified,
    canResend: resendIn <= 0 && !resending,
    resending,
    resendLabel:
      resendIn > 0
        ? `Send a new code in ${formatCountdown(resendIn)}`
        : "Send a new code",
    resend,
  };
}
