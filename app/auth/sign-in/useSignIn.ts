"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { useLogin, useMe } from "@/services/auth/hooks";
import { SignInSchema } from "@/services/auth/types";
import { extractMessageSignIn } from "@/lib/helpers/error";

type Errors = {
  identifier?: string;
  password?: string;
  form?: string;
};

export function useSignIn() {
  const router = useRouter();
  const login = useLogin();
  const { data: me } = useMe();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [redirecting, setRedirecting] = useState(false);

  const submitting = useRef(false);
  const navigationStarted = useRef(false);

  // Navigation is an external side effect. No synchronous setState in the effect.
  useEffect(() => {
    if (me && !navigationStarted.current) {
      navigationStarted.current = true;
      router.replace("/dashboard");
    }
  }, [me, router]);

  const busy = login.isPending || redirecting || Boolean(me);
  const hasSession = Boolean(me) || redirecting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current || busy || navigationStarted.current) return;

    const parsed = SignInSchema.safeParse({ identifier, password });

    if (!parsed.success) {
      const nextErrors: Errors = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];

        if (field === "identifier" || field === "password") {
          nextErrors[field] ??= issue.message;
        }
      }

      setErrors(nextErrors);
      return;
    }

    submitting.current = true;
    setErrors({});

    try {
      await login.mutateAsync({
        email: parsed.data.identifier,
        password: parsed.data.password,
      });

      setRedirecting(true);

      if (!navigationStarted.current) {
        navigationStarted.current = true;
        router.replace("/dashboard");
      }
    } catch (error) {
      setErrors({ form: extractMessageSignIn(error) });
    } finally {
      submitting.current = false;
    }
  }

  return {
    login,
    identifier,
    setIdentifier,
    password,
    setPassword,
    errors,
    setErrors,
    busy,
    hasSession,
    handleSubmit,
  };
}
