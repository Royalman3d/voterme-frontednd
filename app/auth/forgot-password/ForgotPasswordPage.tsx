"use client";
import { AuthBrand } from "@/components/auth/AuthBrand";

import { ArrowLeftIcon, CheckCircleIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

import { requestPasswordReset, resetPassword } from "@/services/auth/recovery";
import { FormField } from "@/components/auth/FormField";
import { PasswordField } from "@/components/auth/PasswordField";

import {
  actionClass,
  emailSchema,
  errorMessage,
  Errors,
  recoverySchema,
  Stage,
} from "./recovery";
export default function ForgotPasswordPage() {
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<Stage>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || stage === "done") return;
    setErrors({});

    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      setErrors({ email: "Enter a valid email address." });
      return;
    }

    if (stage === "email") {
      submitting.current = true;
      setBusy(true);
      try {
        await requestPasswordReset(parsedEmail.data);
        setEmail(parsedEmail.data);
        setStage("reset");
      } catch (error) {
        setErrors({ form: errorMessage(error, stage) });
      } finally {
        setBusy(false);
        submitting.current = false;
      }
      return;
    }

    const parsed = recoverySchema.safeParse({
      code,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      const fields: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "code" || key === "password" || key === "confirmPassword") {
          fields[key] ??= issue.message;
        }
      }
      setErrors(fields);
      return;
    }

    submitting.current = true;
    setBusy(true);

    try {
      await resetPassword({
        email: parsedEmail.data,
        code: parsed.data.code,
        password: parsed.data.password,
      });

      // Recovery is not login. Discard any previous user's browser cache.
      queryClient.clear();
      setCode("");
      setPassword("");
      setConfirmPassword("");
      setStage("done");
    } catch (error) {
      setErrors({ form: errorMessage(error, stage) });
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  function requestAnotherCode() {
    if (submitting.current) return;
    setStage("email");
    setCode("");
    setPassword("");
    setConfirmPassword("");
    setErrors({});
  }

  return (
    <div className="grid min-h-dvh bg-[#f5f1ea] font-sans text-stone-950 antialiased selection:bg-emerald-200 selection:text-emerald-950 lg:grid-cols-[1.05fr_0.95fr]">
      <AuthBrand />

      <main className="flex items-center justify-center px-6 py-10 sm:px-10 sm:py-14">
        <div className="w-full max-w-sm">
          <Link
            href="/auth/sign-in"
            className="group mb-9 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition-colors hover:text-stone-950"
          >
            <ArrowLeftIcon
              size={17}
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover:-translate-x-0.5"
            />
            Back to sign in
          </Link>

          {stage === "done" ? (
            <div>
              <CheckCircleIcon
                size={40}
                weight="light"
                className="mb-5 text-forest"
                aria-hidden="true"
              />
              <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-[-0.045em]">
                Password updated
              </h1>
              <p
                role="status"
                className="mt-3 text-sm leading-6 text-stone-500"
              >
                You can now sign in to Voterme using your new password.
              </p>
              <Link href="/auth/sign-in" className={`${actionClass} mt-8`}>
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <header>
                <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-[-0.045em]">
                  {stage === "email"
                    ? "Forgot password?"
                    : "Reset your password"}
                </h1>
                <p className="mt-2 text-sm leading-6 text-stone-500">
                  {stage === "email"
                    ? "Enter your account email to request a recovery code."
                    : "If your account can receive a recovery email, check your inbox for your recovery code."}
                </p>
                {stage === "reset" && (
                  <p className="mt-2 break-all text-xs font-semibold text-stone-700">
                    {email}
                  </p>
                )}
              </header>

              <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                {errors.form && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                  >
                    {errors.form}
                  </div>
                )}
                <fieldset
                  disabled={busy}
                  className="min-w-0 space-y-5 disabled:opacity-70"
                >
                  {stage === "email" ? (
                    <FormField
                      id="email"
                      label="Email"
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="you@organisation.org"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setErrors({});
                      }}
                      error={errors.email}
                    />
                  ) : (
                    <>
                      <div className="space-y-2">
                        <label
                          htmlFor="recovery-code"
                          className="block text-sm font-semibold text-stone-900"
                        >
                          Recovery code
                        </label>
                        <input
                          id="recovery-code"
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          placeholder="Code from your email"
                          value={code}
                          onChange={(event) => {
                            setCode(event.target.value.replace(/[^0-9]/g, ""));
                            setErrors((prev) => ({
                              ...prev,
                              code: undefined,
                              form: undefined,
                            }));
                          }}
                          aria-invalid={Boolean(errors.code)}
                          aria-describedby={
                            errors.code ? "recovery-code-error" : undefined
                          }
                          className="w-full rounded-lg border border-stone-300 bg-white/60 px-3.5 py-3 text-base tracking-normal outline-none focus:border-forest focus:ring-2 focus:ring-forest/15"
                        />
                        {errors.code && (
                          <p
                            id="recovery-code-error"
                            className="text-xs text-red-700"
                          >
                            {errors.code}
                          </p>
                        )}
                      </div>
                      <PasswordField
                        id="password"
                        label="New password"
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            password: undefined,
                            confirmPassword: undefined,
                            form: undefined,
                          }));
                        }}
                        error={errors.password}
                      />
                      <PasswordField
                        id="confirmPassword"
                        label="Confirm password"
                        autoComplete="new-password"
                        placeholder="Repeat your password"
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            confirmPassword: undefined,
                            form: undefined,
                          }));
                        }}
                        error={errors.confirmPassword}
                      />
                    </>
                  )}
                </fieldset>

                <div className="relative">
                  <span
                    className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-lg bg-emerald-700"
                    aria-hidden="true"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    aria-busy={busy}
                    className={actionClass}
                  >
                    {stage === "email"
                      ? busy
                        ? "Requesting code…"
                        : "Send recovery code"
                      : busy
                        ? "Updating password…"
                        : "Reset password"}
                  </button>
                </div>
              </form>

              {stage === "reset" && (
                <p className="mt-6 text-center text-sm text-stone-500">
                  Didn&apos;t receive a code?{" "}
                  <button
                    type="button"
                    disabled={busy}
                    className="font-semibold text-stone-950 underline-offset-4 hover:underline disabled:opacity-50"
                    onClick={requestAnotherCode}
                  >
                    Request another
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
