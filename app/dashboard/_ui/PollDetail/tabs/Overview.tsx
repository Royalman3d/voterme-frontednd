"use client";

import type { Poll } from "@/api/poll/types";
import { formatOpens, optionVotes, totalVotes } from "@/lib/helpers/service";
import { EASE } from "@/styles/motion";
import { TrophyIcon } from "@phosphor-icons/react";
import {motion} from "motion/react";
import { useMemo } from "react";
import { DASHBOARD_CARD } from "../../style";

function OverviewTab({ poll }: { poll: Poll }) {
  const votes = totalVotes(poll);
  const hasVotes = votes > 0;
  const isDraft = poll.status === "draft";
  const isScheduled = poll.status === "scheduled";
  const opensLabel = formatOpens(poll.opens_at);

  const sortedOptions = useMemo(
    () =>
      [...poll.options].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
    [poll.options],
  );

  const maxVotes = useMemo(
    () =>
      hasVotes ? Math.max(...sortedOptions.map((opt) => optionVotes(opt))) : 0,
    [hasVotes, sortedOptions],
  );

  const showQuestion = poll.question !== poll.title;

  return (
    <section className={`${DASHBOARD_CARD} min-w-0 p-4 sm:p-8`}>
      {showQuestion && (
        <>
          <p className="text-[11px] font-semibold normal-case tracking-normal text-soft">
            Ballot Question
          </p>
          <h2 className="mt-1.5 wrap-break-word font-display text-[1.2rem] font-semibold leading-snug tracking-[-0.03em] text-ink sm:text-[1.45rem] sm:tracking-[-0.035em]">
            {poll.question}
          </h2>
        </>
      )}

      {poll.context && (
        <p className="mt-3 max-w-2xl wrap-break-word text-[13px] leading-6 text-muted">
          {poll.context}
        </p>
      )}

      <div className={showQuestion || poll.context ? "mt-6 sm:mt-8" : ""}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-3">
          <p className="text-[11px] font-semibold normal-case tracking-normal text-soft">
            {sortedOptions.length}{" "}
            {sortedOptions.length === 1 ? "option" : "options"}
          </p>
          <p className="text-[12px] font-semibold tabular-nums text-muted">
            {hasVotes
              ? `${votes.toLocaleString()} ${votes === 1 ? "vote" : "votes"} cast`
              : "No votes cast yet"}
          </p>
        </div>

        {sortedOptions.length === 0 ? (
          <p className="mt-5 text-[13px] text-muted">
            No options have been added yet.
          </p>
        ) : (
          <ul className="mt-4 space-y-3 sm:mt-5 sm:space-y-4">
            {sortedOptions.map((option, index) => {
              const count = optionVotes(option);
              const pct = hasVotes ? Math.round((count / votes) * 100) : 0;
              const isLeading = hasVotes && count === maxVotes && count > 0;

              return (
                <li
                  key={option.id ?? index}
                  className={`rounded-xl border p-3.5 transition-colors sm:p-4 ${
                    isLeading
                      ? "border-[#dce9dc] bg-forestTint/40"
                      : "border-line/70 bg-surface/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span
                        className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[10px] font-semibold ${
                          isLeading
                            ? "bg-forest text-white"
                            : "bg-forestTint text-[#386447]"
                        }`}
                      >
                        {String.fromCharCode(65 + (index % 26))}
                      </span>

                      {/* Label wraps on small screens; the badge drops below it */}
                      <div className="min-w-0 flex-1">
                        <span className="wrap-break-word text-[13px] font-semibold leading-snug text-ink">
                          {option.label}
                        </span>
                        {isLeading && (
                          <span className="mt-1.5 flex w-fit items-center gap-1 rounded-full bg-forestTint px-2 py-0.5 text-[10px] font-semibold text-[#386447] sm:ml-2 sm:mt-0 sm:inline-flex">
                            <TrophyIcon className="h-2.5 w-2.5" />
                            Leading
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Count stacks over the percentage on mobile */}
                    <div className="flex shrink-0 flex-col items-end text-[12px] tabular-nums leading-tight sm:flex-row sm:items-baseline sm:gap-1">
                      <span className="font-semibold text-muted">
                        {count.toLocaleString()}
                      </span>
                      {hasVotes && (
                        <span className="font-semibold text-ink">
                          <span className="hidden sm:inline">(</span>
                          {pct}%<span className="hidden sm:inline">)</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e6ebe3]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.65, ease: EASE }}
                      className={`h-full rounded-full ${
                        isLeading ? "bg-forest" : "bg-[#5a8f6b]"
                      }`}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {isDraft && (
          <p className="mt-5 rounded-xl border border-line bg-surface px-4 py-3 text-[12px] leading-5 text-muted sm:mt-6">
            This poll is still a draft. Results will appear once voting opens.
          </p>
        )}
        {isScheduled && opensLabel && (
          <p className="mt-5 rounded-xl border border-line bg-surface px-4 py-3 text-[12px] leading-5 text-muted sm:mt-6">
            {opensLabel}. Results will appear once voting opens.
          </p>
        )}
      </div>
    </section>
  );
}

export default OverviewTab;
