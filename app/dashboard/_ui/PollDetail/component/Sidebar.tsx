"use client";

import {
  ArrowSquareOutIcon,
  ArrowUpRightIcon,
  CalendarBlankIcon,
  CheckIcon,
  CopyIcon,
  LockIcon,
  ShieldCheckIcon,
  UserMinusIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

import type { Poll } from "@/services/poll/types";
import { formatCloses, totalVotes } from "@/lib/helpers/service";
import Link from "next/link";
import { DASHBOARD_CARD } from "../../style";

function PollSidebar({
  poll,
  onSwitchToRoll,
}: {
  poll: Poll;
  onSwitchToRoll: () => void;
}) {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [fallbackLink, setFallbackLink] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const votes = totalVotes(poll);
  const isPrivate = poll.private;

  const ballotUrl = isPrivate
    ? `/polls/${poll.id}/private`
    : `/polls?src=shared&id=${poll.id}`;

  const copiedLink = copiedUrl === ballotUrl;

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopyBallotUrl = async () => {
    const link = new URL(ballotUrl, window.location.origin).href;

    try {
      await navigator.clipboard.writeText(link);

      setFallbackLink(null);
      setCopiedUrl(ballotUrl);

      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        setCopiedUrl(null);
      }, 1800);
    } catch {
      setFallbackLink(link);
    }
  };

  return (
    <aside className="flex flex-col gap-4">
      {/* Turnout Hero Card */}
      <div className="overflow-hidden rounded-xl bg-forest-deep p-6 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold text-[#c8dfce]">Votes cast</p>

          <ShieldCheckIcon
            className="h-4 w-4 text-emerald-300/80"
            aria-hidden="true"
          />
        </div>

        <p className="mt-2 font-display text-[2.5rem] font-semibold leading-none tabular-nums tracking-tighter">
          {votes.toLocaleString()}
        </p>

        <p className="mt-2 text-[11px] text-white/60">
          Across {poll.options.length}{" "}
          {poll.options.length === 1 ? "option" : "options"}
        </p>
      </div>

      {/* Audit & Schedule Details */}
      <div className={`${DASHBOARD_CARD} p-5`}>
        <p className="text-[11px] font-semibold normal-case tracking-normal text-soft">
          Ballot record
        </p>

        <dl className="mt-3.5 space-y-3 text-[12px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 text-muted">
              <CalendarBlankIcon className="h-3.5 w-3.5 text-soft" />
              Schedule
            </dt>

            <dd className="font-semibold text-ink">
              {formatCloses(poll.closes_at)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 text-muted">
              <LockIcon className="h-3.5 w-3.5 text-soft" />
              Access
            </dt>

            <dd className="font-semibold text-ink">
              {isPrivate ? "Passkey gated" : "Open electorate"}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="inline-flex items-center gap-1.5 text-muted">
              <UserMinusIcon className="h-3.5 w-3.5 text-soft" />
              Identity
            </dt>

            <dd className="font-semibold text-ink">
              {poll.anonymous ? "Anonymous" : "Recorded"}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleCopyBallotUrl}
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-[12px] font-semibold text-ink transition hover:bg-white"
        >
          {copiedLink ? (
            <>
              <CheckIcon className="h-3.5 w-3.5 text-[#386447]" />
              Ballot link copied
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5 text-muted" />
              Copy ballot URL
            </>
          )}
        </button>

        {fallbackLink && (
          <div role="status" className="mt-3 space-y-1.5">
            <label className="block text-[11px] text-muted">
              Copy ballot link manually:
            </label>
            <input
              type="text"
              readOnly
              value={fallbackLink}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink"
            />
          </div>
        )}
      </div>

      {/* Visibility-Specific Action Card */}
      {isPrivate ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="text-[11px] font-semibold normal-case tracking-normal text-soft">
            Voter roll
          </p>

          <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.02em] text-[#344337]">
            Invite-only voting
          </h3>

          <p className="mt-1.5 text-[12px] leading-5 text-[#849083]">
            Only invited voters with valid passkeys can access and vote on this
            ballot.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onSwitchToRoll}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#326343] transition hover:text-forest"
            >
              Preview roll
            </button>

            <span className="text-line">•</span>

            <Link
              href={`/dashboard/polls/${poll.id}/roll`}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#326343] transition hover:text-forest"
            >
              Manage roll
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <Link
          href={ballotUrl}
          className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-6 py-5 text-[12px] font-semibold text-[#326343] transition hover:bg-white hover:text-forest"
        >
          <span className="inline-flex items-center gap-2">
            <ArrowSquareOutIcon className="h-3.5 w-3.5" />
            View on public polls
          </span>

          <ArrowUpRightIcon className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </aside>
  );
}

export default PollSidebar;
