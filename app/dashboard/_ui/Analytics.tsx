"use client";

import {
  ArrowUpRightIcon,
  BellRingingIcon,
  SparkleIcon,
} from "@phosphor-icons/react";

import { useMyPolls } from "@/services/poll/hooks";
import Link from "next/link";

const LIMIT = 100;

export function Analytics() {
  const {
    data: rows = [],
    isLoading,
    isError,
    refetch,
  } = useMyPolls({ limit: LIMIT });

  if (isLoading) {
    return <p role="status">Loading analytics…</p>;
  }

  if (isError) {
    return (
      <button type="button" onClick={() => void refetch()}>
        Couldn’t load polls. Retry
      </button>
    );
  }

  const counts = {
    open: 0,
    closed: 0,
    scheduled: 0,
    draft: 0,
    archived: 0,
  };

  let privatePolls = 0;
  let anonymousPolls = 0;

  for (const poll of rows) {
    counts[poll.status]++;

    if (poll.private) privatePolls++;
    if (poll.anonymous) anonymousPolls++;
  }

  const publicPolls = rows.length - privatePolls;
  const scope = rows.length === LIMIT ? "First 100 polls" : "Your polls";

  return (
    <section className="mx-auto w-full max-w-6xl">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce9dc] bg-[#edf4ed] px-3 py-1.5 text-[10px] font-semibold tracking-normal text-[#386447]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4f9361]" />
            {counts.open} live
          </span>

          <span className="text-[11px] text-[#9aa397]">{scope}</span>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-ink">
              Analytics
            </h1>

            <p className="mt-3 max-w-xl text-[13px] leading-6 text-muted">
              Publication status and access across your polls.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-[#e6ebe3] bg-white/75 px-3 py-2 text-[11px] text-[#7d887c] shadow-sm sm:flex">
            <SparkleIcon className="h-3.5 w-3.5 text-[#719477]" />
            {rows.length} polls
          </div>
        </div>

        <div className="mt-9 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.75fr)]">
          <div className="relative isolate min-h-82.5 overflow-hidden rounded-xl border border-[#e5ebe2] bg-white p-6 shadow-sm sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-[#e7f0e6] blur-3xl"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 left-1/4 -z-10 h-64 w-64 rounded-full bg-[#f3eee2] blur-3xl"
            />

            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ed] text-[#386447]">
                <BellRingingIcon className="h-5 w-5" />
              </div>

              <span className="rounded-full border border-[#e8ece5] bg-white/80 px-3 py-1.5 text-[10px] font-semibold text-[#8b9589]">
                {counts.scheduled} scheduled
              </span>
            </div>

            <div className="mt-14 max-w-md">
              <p className="text-[10px] font-semibold tracking-normal text-[#77917a]">
                Published polls
              </p>

              <h2 className="mt-3 font-display text-[clamp(1.7rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-ink">
                {counts.open} live · {counts.closed} closed
              </h2>

              <p className="mt-3 max-w-sm text-[13px] leading-6 text-muted">
                {counts.draft} drafts and {counts.archived} archived polls.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <div className="flex -space-x-2">
                <span className="h-7 w-7 rounded-full border-2 border-white bg-[#dce9dd]" />
                <span className="h-7 w-7 rounded-full border-2 border-white bg-[#e9dfcf]" />
                <span className="h-7 w-7 rounded-full border-2 border-white bg-[#d9e3e9]" />
              </div>

              <p className="text-[10px] text-[#929b90]">{scope}</p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-[#e5ebe2] bg-[#f9faf7] p-6">
              <p className="text-[10px] font-semibold tracking-normal text-[#9aa397]">
                Access
              </p>

              <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.02em] text-[#344337]">
                {privatePolls} private polls
              </h3>

              <p className="mt-2 text-[12px] leading-5 text-[#849083]">
                {publicPolls} public polls.
              </p>

              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold text-[#326343] transition hover:text-forest"
              >
                Back to overview
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex-1 rounded-xl border border-[#e5ebe2] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-[#78917a]">
                <SparkleIcon className="h-4 w-4" />

                <span className="text-[10px] font-semibold tracking-normal">
                  Voting rules
                </span>
              </div>

              <p className="mt-3 text-[12px] leading-5 text-[#7e897d]">
                {anonymousPolls} polls allow anonymous voting.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
