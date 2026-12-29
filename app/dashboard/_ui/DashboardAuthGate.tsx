"use client";

import { DashboardAuthContext } from "@/lib/context/DashboardAuth";
import { useContext, type ReactNode } from "react";

// Place this inside each protected page, never around the layout's route slot.
export function DashboardAuthGate({ children }: { children: ReactNode }) {
  const auth = useContext(DashboardAuthContext);

  if (!auth) {
    throw new Error("DashboardAuthGate must be inside DashboardLayout.");
  }

  if (auth.status === "authenticated") {
    return <>{children}</>;
  }

  if (auth.status === "error") {
    return (
      <div className="mx-auto w-full max-w-6xl">
        <div
          role="alert"
          className="rounded-xl border border-line bg-surface p-6 text-sm text-ink"
        >
          <p>Couldn&apos;t load your account.</p>
          <button
            type="button"
            onClick={auth.retry}
            className="mt-4 rounded-xl bg-forest px-4 py-2 text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // The navigation shell stays visible while account-specific content waits.
  return (
    <section role="status" className="mx-auto w-full max-w-6xl">
      <span className="sr-only">
        {auth.status === "signed-out"
          ? "Redirecting to sign in…"
          : "Checking your account…"}
      </span>
      <div aria-hidden="true" className="motion-safe:animate-pulse space-y-5">
        <div className="h-10 w-48 rounded-xl bg-[#e6ebe3]" />
        <div className="h-4 w-72 max-w-full rounded-full bg-[#e6ebe3]" />
        <div className="h-40 w-full rounded-card bg-[#e6ebe3]" />
        <div className="h-72 w-full rounded-card bg-[#e6ebe3]" />
      </div>
    </section>
  );
}
