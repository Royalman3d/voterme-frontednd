"use client";

import { privateRequestError, voteOutcomeUncertain } from "@/api/poll/error";
import { submitPrivateVote } from "@/api/poll/privateBallot";
import type { PrivateBallot } from "@/api/poll/types";
import {
  ArrowRightIcon,
  CheckIcon,
  LockSimpleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import {
  ballotAvailability,
  dateMs,
  formatBallotDate,
  formatTimeLeft,
} from "./ballotTime";

export default function BallotStage({
  poll,
  identifier,
  code,
  unlockedAt,
  onVoted,
}: {
  poll: PrivateBallot;
  identifier: string;
  code: string | null;
  unlockedAt: number;
  onVoted: () => void;
}) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [receiptTimestamp, setReceiptTimestamp] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);
  const [isVoting, setVoting] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [now, setNow] = useState(unlockedAt);
  const voteInFlight = useRef(false);
  const acknowledged = useRef(false);
  const hasVoted = receiptTimestamp !== null;

  const sortedOptions = poll.options;
  const selectedOption = sortedOptions.find(
    (option) => option.id === selectedOptionId,
  );
  const closes = dateMs(poll.closes_at);
  const availability = ballotAvailability(poll, now);
  const closeDate = closes === null ? null : formatBallotDate(closes);
  const timeLeft = closes === null ? null : formatTimeLeft(closes, now);
  const blocked = availability !== "open" || uncertain || !code;

  // Keep the local countdown fresh without polling or forcing network requests.
  // Wake at the closing time if it arrives before the next minute tick.
  useEffect(() => {
    if (closes === null || closes <= now || hasVoted) return;
    const delay = Math.min(60_000, Math.max(1, closes - Date.now()));
    const timer = window.setTimeout(() => setNow(Date.now()), delay);
    return () => window.clearTimeout(timer);
  }, [closes, now, hasVoted]);

  const shortId =
    identifier.length > 10 ? `${identifier.slice(0, 8)}…` : identifier;

  async function handleCastVote() {
    if (
      !selectedOption ||
      !confirming ||
      !code ||
      voteInFlight.current ||
      acknowledged.current ||
      uncertain
    )
      return;

    const checkedAt = Date.now();
    if (ballotAvailability(poll, checkedAt) !== "open") {
      setNow(checkedAt);
      setVoteError("This ballot is no longer accepting votes.");
      return;
    }

    voteInFlight.current = true;
    setVoting(true);
    setVoteError(null);

    try {
      const receipt = await submitPrivateVote(poll.id, selectedOption.id, {
        identifier,
        code,
      });
      acknowledged.current = true;

      setReceiptTimestamp(
        formatBallotDate(Date.parse(receipt.created_at), true),
      );
      setConfirming(false);
      onVoted();
    } catch (error) {
      setVoteError(privateRequestError(error, "vote"));
      if (voteOutcomeUncertain(error)) {
        setUncertain(true);
      }
    } finally {
      voteInFlight.current = false;
      setVoting(false);
    }
  }

  async function handleCopyReceipt() {
    if (!receiptTimestamp || !selectedOption) return;

    const lines = [
      poll.title,
      `Choice: ${selectedOption.label}`,
      `Confirmed at: ${receiptTimestamp}`,
    ];
    if (!poll.anonymous) lines.push(`Passkey reference: ${identifier}`);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setCopyError(null);
    } catch {
      setCopied(false);
      setCopyError("Could not copy. You can select the receipt text manually.");
    }
  }

  const voteErrorMessage =
    voteError ??
    (availability === "closed" && !hasVoted ? "Voting has closed." : null);

  const question = poll.question.trim();
  const showQuestion = question && question !== poll.title.trim();
  const primaryButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-forest px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500";
  const secondaryButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 pb-12 pt-10 sm:pt-14 lg:px-10 lg:pb-20 lg:pt-16">
      <div className="grid items-start gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0">
          <header className="border-b border-stone-200 pb-7 sm:pb-9">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                <LockSimpleIcon
                  className="size-4 text-forest"
                  aria-hidden="true"
                />
                Private ballot
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  hasVoted || availability === "open"
                    ? "text-forest"
                    : "text-stone-600"
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    hasVoted || availability === "open"
                      ? "bg-forest"
                      : "bg-stone-400"
                  }`}
                  aria-hidden="true"
                />
                {hasVoted
                  ? "Vote recorded"
                  : availability === "open"
                    ? "Open for voting"
                    : availability === "closed"
                      ? "Voting closed"
                      : availability === "scheduled"
                        ? "Not yet open"
                        : "Unavailable"}
              </span>
            </div>

            <h1 className="mt-5 text-balance font-display text-[clamp(2rem,4.8vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-stone-950 wrap-break-word">
              {poll.title}
            </h1>

            {poll.context && (
              <p className="mt-4 max-w-xl whitespace-pre-line wrap-break-word text-sm leading-[1.8] text-stone-600 sm:text-[15px]">
                {poll.context}
              </p>
            )}
          </header>

          {hasVoted ? (
            <VoteReceipt
              {...{
                poll,
                selectedOption,
                receiptTimestamp,
                identifier,
                handleCopyReceipt,
                secondaryButton,
                primaryButton,
                copied,
                copyError,
              }}
            />
          ) : (
            <section className="mt-7 sm:mt-9">
              {showQuestion ? (
                <h2
                  id="ballot-question"
                  className="max-w-xl text-balance font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-stone-950 sm:text-[1.6rem]"
                >
                  {question}
                </h2>
              ) : (
                <h2 id="ballot-question" className="sr-only">
                  {poll.title}
                </h2>
              )}

              <fieldset
                disabled={confirming || isVoting || blocked}
                className="min-w-0"
              >
                <legend
                  className={`text-sm text-stone-500 ${showQuestion ? "mt-2" : ""}`}
                >
                  Choose one option.
                </legend>

                <div
                  role="radiogroup"
                  aria-labelledby="ballot-question"
                  className="mt-5 space-y-2.5"
                >
                  {sortedOptions.map((option) => {
                    const selected = selectedOptionId === option.id;

                    return (
                      <label
                        key={option.id}
                        className={`group relative flex min-h-17 items-center gap-3.5 rounded-xl border px-4 py-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-forest/50 has-focus-visible:ring-offset-2 sm:gap-4 sm:px-5 ${
                          selected
                            ? "border-forest bg-[#edf4ed]"
                            : "border-stone-200 bg-white"
                        } ${
                          confirming || isVoting || blocked
                            ? selected
                              ? "cursor-default"
                              : "cursor-not-allowed opacity-60"
                            : selected
                              ? "cursor-pointer"
                              : "cursor-pointer hover:border-stone-400 hover:bg-stone-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`poll-${poll.id}`}
                          value={option.id}
                          checked={selected}
                          onChange={() => {
                            setVoteError(null);
                            setSelectedOptionId(option.id);
                          }}
                          className="sr-only"
                        />

                        <span
                          aria-hidden="true"
                          className={`grid size-5.5 shrink-0 place-items-center rounded-full border-[1.5px] ${
                            selected
                              ? "border-forest bg-forest"
                              : "border-stone-400 bg-white"
                          }`}
                        >
                          {selected && (
                            <CheckIcon
                              weight="bold"
                              className="size-3.5 text-white"
                            />
                          )}
                        </span>

                        <span
                          className={`min-w-0 flex-1 wrap-break-word text-[15px] leading-relaxed sm:text-base ${
                            selected
                              ? "font-semibold text-forest-deep"
                              : "font-semibold text-stone-800"
                          }`}
                        >
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {voteErrorMessage && !isVoting && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm leading-relaxed text-red-800"
                >
                  <WarningCircleIcon
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {voteErrorMessage}
                </div>
              )}

              <div className="mt-6 border-t border-stone-200 pt-5">
                {confirming && selectedOption ? (
                  <div className="rounded-xl border border-[#dce9dc] bg-[#f5f8f4] p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-stone-950">
                      Confirm your choice
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                      You are voting for{" "}
                      <span className="font-semibold text-forest-deep wrap-break-word">
                        {selectedOption.label}
                      </span>
                      . You cannot change your vote after submitting.
                    </p>

                    <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        disabled={isVoting || blocked}
                        onClick={() => {
                          setVoteError(null);
                          setConfirming(false);
                        }}
                        className={secondaryButton}
                      >
                        Change choice
                      </button>

                      <button
                        type="button"
                        disabled={isVoting || blocked}
                        aria-busy={isVoting}
                        onClick={handleCastVote}
                        className={primaryButton}
                      >
                        {isVoting ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
                            />
                            Recording vote…
                          </>
                        ) : (
                          <>
                            Confirm vote
                            <CheckIcon
                              className="size-4"
                              weight="bold"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-relaxed text-stone-500">
                      One vote per passkey.
                    </p>
                    <button
                      type="button"
                      disabled={!selectedOptionId || blocked}
                      onClick={() => {
                        setVoteError(null);
                        setConfirming(true);
                      }}
                      className={primaryButton}
                    >
                      Review vote
                      <ArrowRightIcon className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <BallotDetails
          {...{ poll, shortId, hasVoted, closeDate, timeLeft, availability }}
        />
      </div>
    </div>
  );
}

import { BallotDetails } from "./BallotDetails";
import { VoteReceipt } from "./VoteReceipt";
