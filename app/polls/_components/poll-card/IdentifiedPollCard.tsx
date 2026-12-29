"use client";

import { useMe } from "@/services/auth/hooks";
import type { Poll } from "@/services/poll/types";
import { CircleNotchIcon, UserIcon } from "@phosphor-icons/react";
import { isAxiosError } from "axios";
import Link from "next/link";
import type { ReactNode } from "react";
import { PollCardFrame } from "./CardParts";
import { PollBallot } from "./PollBallot";

type AccessStatus = "checking" | "signed-out" | "authenticated" | "error";

function getViewerKey(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;

  const user = value as { id?: unknown; email?: unknown };
  if (typeof user.id === "string" && user.id.length > 0) {
    return `user:${user.id}`;
  }
  if (typeof user.email === "string" && user.email.length > 0) {
    return `user:${user.email}`;
  }
  return null;
}

export function IdentifiedPollCard({
  poll,
  shouldCheckVote,
  visual,
  header,
  preview,
}: {
  poll: Poll;
  shouldCheckVote: boolean;
  visual: ReactNode;
  header: ReactNode;
  preview: ReactNode;
}) {
  // Existing auth query: every identified card observes the same session cache.
  const session = useMe();
  const viewerKey = getViewerKey(session.data);
  const unauthorized =
    isAxiosError(session.error) &&
    [401, 403].includes(session.error.response?.status ?? 0);

  const status: AccessStatus =
    session.isPending || (unauthorized && session.isFetching)
      ? "checking"
      : unauthorized
        ? "signed-out"
        : session.isSuccess && viewerKey
          ? "authenticated"
          : session.isError
            ? "error"
            : "signed-out";

  if (status === "authenticated" && viewerKey) {
    return (
      <PollCardFrame pollId={poll.id} visual={visual} header={header}>
        <PollBallot
          key={viewerKey}
          poll={poll}
          shouldCheckVote={shouldCheckVote}
          viewerKey={viewerKey}
        />
      </PollCardFrame>
    );
  }

  return (
    <PollCardFrame
      pollId={poll.id}
      visual={visual}
      header={header}
      overlay={
        <div className="absolute inset-0 z-20 flex items-start justify-center overflow-y-auto bg-[#102e1d]/25 p-5 pt-20 backdrop-blur-[5px] sm:items-center sm:p-6">
          <div className="w-full max-w-sm shrink-0 rounded-xl border border-stone-200 bg-white p-6 text-center text-stone-950 shadow-sm sm:p-8">
            <div className="mx-auto grid size-11 place-items-center rounded-full bg-forestTint text-forest">
              {status === "checking" ? (
                <CircleNotchIcon
                  size={22}
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <UserIcon size={22} aria-hidden="true" />
              )}
            </div>
            <h3
              id={`poll-access-${poll.id}`}
              className="mt-4 font-display text-xl font-semibold tracking-tight"
            >
              {status === "checking"
                ? "Checking your account"
                : status === "error"
                  ? "Couldn’t check your account"
                  : "An account is required"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              This is a public, non-anonymous poll. Your username is required to
              record your vote.
            </p>

            {status === "checking" ? (
              <p role="status" className="mt-5 text-xs text-stone-500">
                Please wait…
              </p>
            ) : status === "error" ? (
              <button
                type="button"
                className="mt-5 w-full rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-deep disabled:opacity-50"
                disabled={session.isFetching}
                onClick={() => void session.refetch()}
              >
                {session.isFetching ? "Checking…" : "Try again"}
              </button>
            ) : (
              <div className="mt-6 space-y-3">
                <Link
                  href="/auth/sign-up"
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                >
                  Create an account
                </Link>
                <p className="text-xs text-stone-500">
                  Already registered?{" "}
                  <Link
                    href="/auth/sign-in"
                    className="font-semibold text-forest underline underline-offset-2"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      }
    >
      {preview}
    </PollCardFrame>
  );
}
