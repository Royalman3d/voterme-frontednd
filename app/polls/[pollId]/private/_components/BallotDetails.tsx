"use client";

import type { PrivateBallot } from "@/services/poll/types";
import { ShieldCheckIcon } from "@phosphor-icons/react";

import { DetailRow } from "./DetailRow";
export function BallotDetails({
  poll,
  shortId,
  hasVoted,
  closeDate,
  timeLeft,
  availability,
}: {
  poll: PrivateBallot;
  shortId: string;
  hasVoted: boolean;
  closeDate: string | null;
  timeLeft: string | null;
  availability: string;
}) {
  return (
    <aside
      aria-label="Ballot details"
      className="border-t border-stone-200 pt-6 lg:sticky lg:top-24 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0"
    >
      <div className="flex items-center gap-3">
        <ShieldCheckIcon
          weight="duotone"
          className="size-7 shrink-0 text-forest"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-xs text-stone-500">
            {hasVoted ? "Passkey used" : "Verified passkey"}
          </p>
          <p className="mt-0.5 truncate font-mono text-sm font-semibold text-stone-900">
            {shortId}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5 border-t border-stone-200 pt-5 lg:grid-cols-1">
        <DetailRow label="Voter identity">
          {poll.anonymous ? "Anonymous" : "Recorded"}
        </DetailRow>

        <DetailRow label="Closes">
          {closeDate ?? "No closing date"}
          {timeLeft && availability === "open" && !hasVoted && (
            <span className="mt-1 block text-xs font-normal text-stone-500">
              {timeLeft}
            </span>
          )}
        </DetailRow>
      </dl>
    </aside>
  );
}
