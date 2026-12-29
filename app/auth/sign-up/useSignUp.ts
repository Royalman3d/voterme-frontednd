"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useMe, useSignup } from "@/services/auth/hooks";
import {
  ConfirmationSchema,
  Errors,
  SessionSchema,
  SignupFormSchema,
} from "@/services/auth/types";
import { extractMessageSignup } from "@/lib/helpers/error";

const GOOGLE_AUTH_URL = process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL;

export function useSignUp() {
  const router = useRouter();
  const signup = useSignup();
  const { data: me } = useMe();

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [googleLoading, setGoogleLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    email: string;
    message: string;
  } | null>(null);

  const submitting = useRef(false);
  const navigationStarted = useRef(false);

  useEffect(() => {
    if (me && !confirmation && !navigationStarted.current) {
      navigationStarted.current = true;
      router.replace("/dashboard");
    }
  }, [me, confirmation, router]);

  const busy = signup.isPending || googleLoading || redirecting || Boolean(me);
  const clearError = (field: keyof Errors) => {
    setErrors((previous) =>
      previous[field] || previous.form
        ? { ...previous, [field]: undefined, form: undefined }
        : previous
    );
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current || busy || confirmation || navigationStarted.current)
      return;

    const parsed = SignupFormSchema.safeParse({
      username,
      full_name: fullName,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === "username" ||
          field === "full_name" ||
          field === "email" ||
          field === "password" ||
          field === "confirmPassword"
        ) {
          nextErrors[field] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    submitting.current = true;
    setErrors({});

    try {
      const data = await signup.mutateAsync({
        username: parsed.data.username,
        full_name: parsed.data.full_name || undefined,
        email: parsed.data.email,
        password: parsed.data.password,
      });

      // HTTP 202: account exists but is not yet authenticated.
      const awaitingConfirmation = ConfirmationSchema.safeParse(data);
      if (awaitingConfirmation.success) {
        setConfirmation({
          email: parsed.data.email,
          message:
            awaitingConfirmation.data.message ||
            "Check your email to confirm your account.",
        });
        setPassword("");
        setConfirmPassword("");
        return;
      }

      // HTTP 201: actual authenticated TokenResponse.
      if (SessionSchema.safeParse(data).success) {
        setPassword("");
        setConfirmPassword("");
        setRedirecting(true);
        if (!navigationStarted.current) {
          navigationStarted.current = true;
          router.replace("/dashboard");
        }
        return;
      }

      // An unknown successful response is not proof of account confirmation.
      setErrors({
        form: "Unexpected signup response. Please try signing in or check your email.",
      });
    } catch (error) {
      setErrors({ form: extractMessageSignup(error) });
    } finally {
      submitting.current = false;
    }
  }

  function handleGoogle() {
    if (!GOOGLE_AUTH_URL || busy || submitting.current || confirmation) return;
    setErrors({});
    setGoogleLoading(true);

    try {
      const url = new URL(GOOGLE_AUTH_URL);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error("Invalid Google sign-in URL");
      }
      window.location.assign(url.href);
    } catch {
      setErrors({ form: "Google sign-in is currently unavailable." });
      setGoogleLoading(false);
    }
  }

  return {
    signup,
    username,
    setUsername,
    fullName,
    setFullName,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    errors,
    googleLoading,
    redirecting,
    confirmation,
    busy,
    clearError,
    handleSubmit,
    handleGoogle,
    me,
    GOOGLE_AUTH_URL,
  };
}
