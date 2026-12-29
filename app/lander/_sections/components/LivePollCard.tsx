"use client";
import { useDefaultPoll } from "@/services/poll/hooks";
import { PollCardHeader } from "@/app/polls/_components/poll-card/CardParts";
import { PollBallot } from "@/app/polls/_components/poll-card/PollBallot";
import Link from "next/link";
export function LivePollCard() {
  const { data: poll, isPending, isError, refetch } = useDefaultPoll();
  if (isPending)
    return (
      <div
        role="status"
        className="min-h-80 motion-safe:animate-pulse rounded-card bg-stone-200"
      >
        <span className="sr-only">Loading ballot</span>
      </div>
    );
  if (
    isError ||
    !poll ||
    poll.private ||
    !["scheduled", "open", "closed"].includes(poll.status)
  )
    return (
      <div className="p-6 rounded-card bg-white border border-stone-200">
        <p role="status">This ballot is unavailable.</p>
        <button
          type="button"
          className="mt-4 text-forest underline"
          onClick={() => void refetch()}
        >
          Try again
        </button>
        <Link className="ms-5 underline" href="/polls">
          Browse polls
        </Link>
      </div>
    );
  return (
    <article className="rounded-card bg-white border border-stone-300 p-6 sm:p-8">
      <PollCardHeader poll={poll} />
      <h3 className="mt-6 font-display text-3xl font-semibold tracking-tight text-ink">
        {poll.question}
      </h3>
      {poll.anonymous ? (
        <PollBallot key={poll.id} poll={poll} shouldCheckVote />
      ) : (
        <Link
          href={"/polls?id=" + poll.id}
          className="mt-6 inline-flex rounded-lg bg-forest text-white px-5 py-3"
        >
          View identified ballot
        </Link>
      )}
    </article>
  );
}
