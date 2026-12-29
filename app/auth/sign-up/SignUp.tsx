"use client";
import { AuthBrand } from "@/components/auth/AuthBrand";

import { ArrowLeftIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { FormField } from "@/components/auth/FormField";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordField } from "@/components/auth/PasswordField";

import { useSignUp } from "./useSignUp";
export function SignUp() {
  const {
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
  } = useSignUp();
  return (
    <div className="grid min-h-dvh bg-[#f5f1ea] font-sans text-stone-950 antialiased selection:bg-emerald-200 selection:text-emerald-950 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Match the migrated sign-in page. */}
      <AuthBrand />

      <main className="flex items-center justify-center px-6 py-10 sm:px-10 sm:py-14">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition-colors hover:text-stone-950 lg:hidden"
          >
            <ArrowLeftIcon
              size={17}
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover:-translate-x-0.5"
            />
            Voterme
          </Link>

          {confirmation ? (
            <section
              aria-labelledby="confirmation-heading"
              className="rounded-xl border border-stone-300 bg-white/70 p-6 sm:p-8"
            >
              <div className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-forestTint text-forest">
                <EnvelopeSimpleIcon size={25} aria-hidden="true" />
              </div>

              <h1
                id="confirmation-heading"
                className="font-display text-3xl font-semibold tracking-[-0.04em]"
              >
                Check your email
              </h1>

              <p
                role="status"
                className="mt-4 wrap-break-word text-sm leading-7 text-stone-600"
              >
                {confirmation.message}
              </p>

              <p className="mt-2 wrap-break-word text-sm text-stone-600">
                Email:{" "}
                <span className="font-semibold text-stone-950">
                  {confirmation.email}
                </span>
              </p>

              <p className="mt-3 text-sm leading-6 text-stone-500">
                Open the confirmation link in your inbox. Once confirmed, return
                to sign in. If you can&apos;t find the email, check your spam
                folder.
              </p>

              <Link
                href="/auth/sign-in"
                className="mt-7 inline-flex w-full items-center justify-center rounded-lg bg-stone-950 px-4 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Go to sign in
              </Link>
            </section>
          ) : me || redirecting ? (
            <section aria-labelledby="redirect-heading">
              <h1
                id="redirect-heading"
                className="font-display text-3xl font-semibold tracking-tight"
              >
                You&apos;re signed in
              </h1>
              <p role="status" className="mt-3 text-sm text-stone-500">
                Opening your dashboard…
              </p>
            </section>
          ) : (
            <>
              <header>
                <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-[-0.045em]">
                  Create your account
                </h1>
                <p className="mt-2 text-sm leading-6 text-stone-500">
                  Set up your account and start making decisions together.
                </p>
              </header>

              <div className="mt-8 space-y-5">
                {GOOGLE_AUTH_URL && (
                  <>
                    <fieldset
                      disabled={busy}
                      className="min-w-0 disabled:opacity-70"
                    >
                      <GoogleButton
                        loading={googleLoading}
                        onClick={handleGoogle}
                      />
                    </fieldset>
                    <div className="relative">
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center"
                      >
                        <div className="w-full border-t border-stone-300" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-[#f5f1ea] px-3 text-xs text-stone-500">
                          or sign up with email
                        </span>
                      </div>
                    </div>
                  </>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
                    className="min-w-0 space-y-4 disabled:opacity-70"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        id="username"
                        label="Username"
                        type="text"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="your_username"
                        value={username}
                        onChange={(event) => {
                          setUsername(event.target.value);
                          clearError("username");
                        }}
                        error={errors.username}
                      />

                      <FormField
                        id="full_name"
                        label="Full name (optional)"
                        type="text"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={fullName}
                        onChange={(event) => {
                          setFullName(event.target.value);
                          clearError("full_name");
                        }}
                        error={errors.full_name}
                      />
                    </div>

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
                        clearError("email");
                      }}
                      error={errors.email}
                    />

                    <PasswordField
                      id="password"
                      label="Password"
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        clearError("password");
                      }}
                      error={errors.password}
                    />

                    <PasswordField
                      id="confirmPassword"
                      label="Confirm password"
                      autoComplete="new-password"
                      placeholder="Enter your password again"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        clearError("confirmPassword");
                      }}
                      error={errors.confirmPassword}
                    />
                  </fieldset>

                  <div className="relative">
                    <span
                      className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-lg bg-emerald-700"
                      aria-hidden="true"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      aria-busy={signup.isPending}
                      className="relative inline-flex w-full items-center justify-center rounded-lg bg-stone-950 px-4 py-3.5 text-sm font-semibold text-stone-50 transition-colors hover:bg-forest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {signup.isPending
                        ? "Creating account…"
                        : "Create account"}
                    </button>
                  </div>
                </form>

                <p className="text-center text-sm text-stone-500">
                  Already have an account?{" "}
                  <Link
                    href="/auth/sign-in"
                    className="font-semibold text-stone-950 underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default SignUp;
