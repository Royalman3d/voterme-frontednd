"use client";
import { AuthBrand } from "@/components/auth/AuthBrand";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { FormField } from "@/components/auth/FormField";
import { PasswordField } from "@/components/auth/PasswordField";

import { useSignIn } from "./useSignIn";
export function SignIn() {
  const {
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
  } = useSignIn();
  return (
    <div className="grid min-h-dvh bg-[#f5f1ea] font-sans text-stone-950 antialiased selection:bg-emerald-200 selection:text-emerald-950 lg:grid-cols-[1.05fr_0.95fr]">
      {/* Brand panel */}
      <AuthBrand />

      {/* Interactive sign-in form */}
      <main className="flex items-center justify-center px-6 py-10 sm:px-10 sm:py-14">
        <div className="w-full max-w-sm">
          <Link
            href="/"
            className="group mb-9 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition-colors hover:text-stone-950 lg:hidden"
          >
            <ArrowLeftIcon
              size={17}
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover:-translate-x-0.5"
            />
            Voterme
          </Link>

          <header>
            <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-[-0.045em]">
              Sign in
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Access your ballots, rolls, and results.
            </p>
          </header>

          <div className="mt-8 space-y-6">
            {hasSession ? (
              <p
                role="status"
                className="rounded-xl border border-emerald-800/15 bg-emerald-50 px-4 py-4 text-sm text-emerald-900"
              >
                Signed in. Opening your dashboard…
              </p>
            ) : (
              <>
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
                    className="min-w-0 space-y-5 disabled:opacity-70"
                  >
                    <FormField
                      id="identifier"
                      label="Email"
                      type="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="you@organisation.org"
                      value={identifier}
                      onChange={(event) => {
                        setIdentifier(event.target.value);

                        if (errors.identifier || errors.form) {
                          setErrors((previous) => ({
                            ...previous,
                            identifier: undefined,
                            form: undefined,
                          }));
                        }
                      }}
                      error={errors.identifier}
                    />

                    <PasswordField
                      id="password"
                      label="Password"
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);

                        if (errors.password || errors.form) {
                          setErrors((previous) => ({
                            ...previous,
                            password: undefined,
                            form: undefined,
                          }));
                        }
                      }}
                      error={errors.password}
                    />
                  </fieldset>

                  <div className="flex justify-end">
                    <Link
                      href="/auth/forgot-password"
                      className="text-sm font-semibold text-stone-600 underline-offset-4 transition-colors hover:text-forest hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <span
                      className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-lg bg-emerald-700"
                      aria-hidden="true"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      aria-busy={login.isPending}
                      className="relative inline-flex w-full items-center justify-center rounded-lg bg-stone-950 px-4 py-3.5 text-sm font-semibold text-stone-50 transition-colors hover:bg-forest focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {login.isPending ? "Signing in…" : "Sign in"}
                    </button>
                  </div>
                </form>

                <p className="text-center text-sm text-stone-500">
                  New here?{" "}
                  <Link
                    href="/auth/sign-up"
                    className="font-semibold text-stone-950 underline-offset-4 hover:underline"
                  >
                    Create an account
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default SignIn;
