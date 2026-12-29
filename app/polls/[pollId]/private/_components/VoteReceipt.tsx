"use client";

import type { PrivateBallot } from "@/services/poll/types";
import { ArrowRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";
import Link from "next/link";

import { DetailRow } from "./DetailRow";
export function VoteReceipt({
  poll,
  selectedOption,
  receiptTimestamp,
  identifier,
  handleCopyReceipt,
  secondaryButton,
  primaryButton,
  copied,
  copyError,
}: {
  poll: PrivateBallot;
  selectedOption: PrivateBallot["options"][number] | undefined;
  receiptTimestamp: string;
  identifier: string;
  handleCopyReceipt: () => void;
  secondaryButton: string;
  primaryButton: string;
  copied: boolean;
  copyError: string | null;
}) {
  return (
    <section
      aria-live="polite"
      className="mt-7 overflow-hidden rounded-xl border border-stone-200 bg-white sm:mt-9"
    >
      <div className="flex items-start gap-3.5 border-b border-[#dce9dc] bg-[#edf4ed] p-5 sm:p-7">
        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-forest text-white">
          <CheckIcon className="size-5" weight="bold" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold leading-tight tracking-tight text-forest-deep">
            Your vote is in.
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-forest/80">
            Your passkey cannot cast another vote on this ballot.
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <p className="text-xs font-semibold text-stone-500">Your choice</p>
        <p className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-stone-950 wrap-break-word">
          {selectedOption?.label}
        </p>

        <dl className="mt-6 grid gap-5 border-t border-stone-200 pt-5 sm:grid-cols-2">
          <DetailRow label="Confirmed at">
            <span className="tabular-nums">{receiptTimestamp}</span>
          </DetailRow>
          <DetailRow label="Passkey reference">
            {poll.anonymous ? (
              "Not included"
            ) : (
              <span className="font-mono wrap-break-word">{identifier}</span>
            )}
          </DetailRow>
        </dl>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-stone-200 px-5 py-4 sm:flex-row sm:justify-between sm:px-7">
        <button
          type="button"
          onClick={handleCopyReceipt}
          className={secondaryButton}
        >
          {copied ? (
            <CheckIcon className="size-4 text-forest" aria-hidden="true" />
          ) : (
            <CopyIcon className="size-4 text-stone-500" aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy receipt"}
        </button>

        <Link href="/polls" className={primaryButton}>
          Return to polls
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {copyError && (
        <p role="status" className="px-5 pb-4 text-sm text-stone-600 sm:px-7">
          {copyError}
        </p>
      )}
      <span role="status" className="sr-only">
        {copied ? "Receipt copied." : ""}
      </span>
    </section>
  );
}
