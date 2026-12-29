"use client";

import type { Poll } from "@/api/poll/types";
import {
  CheckIcon,
  CircleNotchIcon,
  ClockIcon,
  LockKeyIcon,
} from "@phosphor-icons/react";
import { usePollBallot } from "./usePollBallot";

export function PollBallot({
  poll,
  shouldCheckVote,
  viewerKey = "anonymous",
}: {
  poll: Poll;
  shouldCheckVote: boolean;
  viewerKey?: string;
}) {
  const {
    receipt,
    check,
    pending,
    voted,
    uncertain,
    locallyClosed,
    selected,
    canVote,
    displayResults,
    showCounts,
    awaitingResults,
    isProjected,
    total,
    cast,
    reconcile,
  } = usePollBallot(poll, shouldCheckVote, viewerKey);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Only the context and options scroll on a desktop card. */}
      <div className="min-h-0 flex-1 py-5 lg:overflow-y-auto lg:pr-1">
        {poll.context && (
          <p className="mb-6 whitespace-pre-line wrap-break-word text-sm leading-[1.75] text-stone-600">
            {poll.context}
          </p>
        )}

        {(showCounts || awaitingResults) && (
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-stone-900">
              {isProjected
                ? "Estimated results"
                : poll.status === "closed"
                  ? "Final results"
                  : "Results"}
            </h3>
            {total !== null ? (
              <span className="text-xs tabular-nums text-stone-500">
                {isProjected ? "~" : ""}
                {total.toLocaleString("en-GB")} {total === 1 ? "vote" : "votes"}
              </span>
            ) : awaitingResults ? (
              <span className="text-xs text-stone-500">Updating…</span>
            ) : null}
          </div>
        )}

        {!poll.options.length ? (
          <p className="rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-sm text-stone-500">
            No options available.
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5" aria-label="Ballot options">
            {poll.options.map((option, i) => {
              const chosen = selected === option.id;
              const result = displayResults.get(option.id);
              const count = result?.vote_count;
              const pct =
                result?.percentage ??
                (count !== undefined && total !== null
                  ? total > 0
                    ? Math.min(100, Math.round((count / total) * 100))
                    : 0
                  : null);

              const marker = (
                <span
                  aria-hidden="true"
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border font-mono text-[11px] ${
                    chosen
                      ? "border-forest bg-forest text-white"
                      : "border-stone-200 bg-stone-50 text-stone-500 group-hover:border-forest group-hover:text-forest"
                  }`}
                >
                  {chosen ? (
                    uncertain ? (
                      <ClockIcon size={15} />
                    ) : (
                      <CheckIcon weight="bold" size={15} />
                    )
                  ) : i < 26 ? (
                    String.fromCharCode(65 + i)
                  ) : (
                    i + 1
                  )}
                </span>
              );

              return (
                <li key={option.id}>
                  {canVote ? (
                    <button
                      type="button"
                      onClick={() => void cast(option.id)}
                      className="group flex w-full items-center gap-3 rounded-xl border border-stone-200 bg-white px-3.5 py-3.5 text-left text-stone-800 transition-colors hover:border-forest hover:bg-forestTint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                    >
                      {marker}
                      <span className="min-w-0 flex-1 wrap-break-word text-sm font-semibold leading-relaxed">
                        {option.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 rounded-full border border-stone-300 transition-colors group-hover:border-forest"
                      />
                    </button>
                  ) : (
                    <div
                      className={`rounded-xl border px-3.5 py-3.5 ${
                        chosen
                          ? "border-forest/25 bg-forestTint text-forest"
                          : "border-stone-200 bg-stone-50/60 text-stone-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {marker}
                        <span
                          className={`min-w-0 flex-1 wrap-break-word text-sm leading-relaxed ${chosen ? "font-semibold" : ""}`}
                        >
                          {option.label}
                        </span>
                        {count !== undefined && (
                          <span className="shrink-0 text-right">
                            {pct !== null && (
                              <span className="block text-sm font-semibold tabular-nums">
                                {Number(pct.toFixed(1))}%
                              </span>
                            )}
                            <span className="block text-[10px] tabular-nums text-stone-500">
                              {count.toLocaleString("en-GB")}{" "}
                              {count === 1 ? "vote" : "votes"}
                            </span>
                          </span>
                        )}
                      </div>
                      {pct !== null && (
                        <div
                          role="progressbar"
                          aria-label={option.label}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={pct}
                          className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200"
                        >
                          <div
                            className={`h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none ${chosen ? "bg-forest" : "bg-stone-400"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                      {pct === null && awaitingResults && (
                        <div
                          aria-hidden="true"
                          className="mt-3 h-1.5 rounded-full bg-stone-200 motion-safe:animate-pulse"
                        />
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* A stable receipt, outside the scrolling content. */}
      <footer className="flex min-h-14 flex-none flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-stone-200 py-3 text-xs">
        <div aria-live="polite" className="min-w-0">
          {voted ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
              <CheckIcon weight="bold" size={14} aria-hidden="true" />
              Vote recorded
            </span>
          ) : pending ? (
            <span className="inline-flex items-center gap-1.5 text-stone-500">
              <CircleNotchIcon
                size={14}
                aria-hidden="true"
                className="motion-safe:animate-spin"
              />
              Vote submitted · syncing
            </span>
          ) : uncertain ? (
            <span className="text-amber-800">
              {check.isFetching
                ? "Verifying your vote…"
                : "Vote not yet confirmed."}{" "}
              <button
                type="button"
                disabled={check.isFetching}
                onClick={() => {
                  if (receipt) void reconcile(receipt);
                }}
                className="font-semibold underline underline-offset-2 disabled:opacity-50"
              >
                {check.isFetching ? "Checking…" : "Check again"}
              </button>
            </span>
          ) : receipt?.phase === "rejected" ? (
            <p className="text-red-700">
              Vote not confirmed. Please try again.
            </p>
          ) : locallyClosed ? (
            <span className="text-stone-500">
              Voting is currently unavailable
            </span>
          ) : poll.status === "closed" ? (
            <span className="text-stone-500">Voting closed</span>
          ) : poll.status === "scheduled" ? (
            <span className="text-stone-500">Voting has not opened</span>
          ) : poll.options.length === 0 ? (
            <span className="text-stone-500">Ballot unavailable</span>
          ) : (
            <span className="text-stone-500">Select one option to vote</span>
          )}
        </div>

        {voted &&
        !pending &&
        !check.isFetching &&
        (isProjected || !showCounts || check.isError) ? (
          <button
            type="button"
            onClick={() => void check.refetch()}
            className="shrink-0 text-[11px] font-semibold text-stone-500 underline underline-offset-2 hover:text-forest"
          >
            Refresh results
          </button>
        ) : (
          !showCounts &&
          !awaitingResults &&
          !voted &&
          !check.isFetching && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-stone-500">
              <LockKeyIcon size={13} aria-hidden="true" />
              Results restricted
            </span>
          )
        )}
      </footer>
    </div>
  );
}
