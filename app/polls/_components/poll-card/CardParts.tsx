import type { Poll } from "@/services/poll/types";
import { dateLabel } from "@/lib/helpers/service";
import { ClockIcon, DetectiveIcon, UserIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { PollCoverImage } from "./PollCoverImage";
import { SharePollButton } from "./SharePollBtn";

export function PollCardVisual({
  poll,
  first,
}: {
  poll: Poll;
  first: boolean;
}) {
  const date = dateLabel(
    poll.status === "scheduled" ? poll.opens_at : poll.closes_at,
  );
  const datePrefix =
    poll.status === "scheduled"
      ? "Opens"
      : poll.status === "closed"
        ? "Closed"
        : "Closes";
  const tag = poll.tags?.find(
    (item) => item.toLowerCase() !== poll.category.toLowerCase(),
  );

  return (
    <div className="relative isolate flex min-h-65 flex-col justify-between overflow-hidden rounded-xl bg-[#102e1d] p-5 text-white sm:p-6 lg:min-h-0 lg:p-8">
      <PollCoverImage url={poll.thumb_url} first={first} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,20,12,.62) 0%, rgba(6,20,12,.12) 36%, rgba(6,20,12,.92) 100%), radial-gradient(ellipse at 12% 100%, rgba(11,49,29,.7), transparent 70%)",
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3 py-1.5 text-[11px] font-semibold text-white/95">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300"
          />
          <span className="wrap-break-word">{poll.category}</span>
        </span>

        {date && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[11px] text-white/90">
            <ClockIcon size={13} aria-hidden="true" />
            {datePrefix} {date}
          </span>
        )}
      </div>

      <div className="mt-12 min-w-0 lg:mt-8">
        {tag && (
          <p className="mb-3 text-[11px] font-semibold tracking-normal text-emerald-200">
            {tag}
          </p>
        )}
        <h2
          id={`poll-question-${poll.id}`}
          className="text-pretty wrap-break-word font-display text-[clamp(1.65rem,3.2vw,3rem)] font-semibold leading-[1.02] tracking-[-0.045em]"
        >
          {poll.question}
        </h2>
      </div>
    </div>
  );
}

export function PollCardHeader({ poll }: { poll: Poll }) {
  return (
    <header className="flex flex-none flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-stone-100">
          {poll.anonymous ? (
            <DetectiveIcon size={15} aria-hidden="true" />
          ) : (
            <UserIcon size={15} aria-hidden="true" />
          )}
        </span>

        {poll.anonymous ? "Anonymous ballot" : "Identified ballot"}
      </span>

      <SharePollButton
        pollId={poll.id}
        title={poll.question}
      />
    </header>
  );
}

// The article remains the same two-panel grid. Only the gate supplies an overlay.
export function PollCardFrame({
  pollId,
  visual,
  header,
  children,
  overlay,
}: {
  pollId: number;
  visual: ReactNode;
  header: ReactNode;
  children: ReactNode;
  overlay?: ReactNode;
}) {
  const locked = Boolean(overlay);

  return (
    <article
      aria-labelledby={
        locked ? `poll-access-${pollId}` : `poll-question-${pollId}`
      }
      className="relative isolate flex flex-col gap-2 overflow-hidden rounded-xl border border-stone-300/80 bg-[#ede8dd] p-2 shadow-sm lg:grid lg:h-full lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:grid-rows-[minmax(0,1fr)]"
    >
      <div
        className="contents"
        inert={locked || undefined}
        aria-hidden={locked || undefined}
      >
        {visual}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-white px-5 pt-5 sm:px-7 sm:pt-6 lg:min-h-0 lg:px-8 lg:pt-7">
          {header}
          {children}
        </div>
      </div>
      {overlay}
    </article>
  );
}

// An inert, static ballot for the blurred preview. No mutation, vote check,
// or voter-specific results are mounted until authentication succeeds.
export function PollBallotPreview({ poll }: { poll: Poll }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 py-5 lg:overflow-hidden lg:pr-1">
        {poll.context && (
          <p className="mb-6 whitespace-pre-line wrap-break-word text-sm leading-[1.75] text-stone-600">
            {poll.context}
          </p>
        )}
        <ul className="flex flex-col gap-2.5" aria-label="Ballot options">
          {poll.options.map((option, index) => (
            <li
              key={option.id}
              className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-3.5 py-3.5 text-stone-800"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-stone-200 bg-stone-50 font-mono text-[11px] text-stone-500">
                {index < 26 ? String.fromCharCode(65 + index) : index + 1}
              </span>
              <span className="min-w-0 flex-1 wrap-break-word text-sm font-semibold leading-relaxed">
                {option.label}
              </span>
              <span className="h-4 w-4 shrink-0 rounded-full border border-stone-300" />
            </li>
          ))}
        </ul>
      </div>
      <footer className="flex min-h-14 flex-none items-center border-t border-stone-200 py-3 text-xs text-stone-500">
        An account is required to vote.
      </footer>
    </div>
  );
}
