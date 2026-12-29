import { PlusIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PollCardSkeleton } from "@/components/skeletons/PollCardSkeleton";
import { Wordmark } from "@/components/ui/Wordmark";
import { PollsFeed } from "./_components/PollsFeed";

import {
  fetchFeedPage,
  fetchPriorityPoll,
  parsePriorityId,
} from "@/services/poll/feed";

export const metadata: Metadata = {
  title: "Browse public polls | Voterme",
  description:
    "Explore public ballots, cast your vote and discover what people are voting on.",
};

type SearchParams = Promise<{
  id?: string | string[];
}>;

export default function PollsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <main className="relative isolate flex h-dvh flex-col overflow-hidden bg-[#f5f1ea] text-stone-950 antialiased selection:bg-emerald-200 selection:text-emerald-950">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 90% 100%, #dce5d8 0%, transparent 75%)",
        }}
      />

      {/* Header */}
      <header className="relative z-30 flex-none border-b border-stone-300/60 bg-[#f5f1ea]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-5">
            <Wordmark />

            <div
              aria-hidden="true"
              className="hidden h-6 w-px bg-stone-300 sm:block"
            />

            <h1 className="sr-only text-sm font-semibold tracking-tight text-stone-600 sm:not-sr-only">
              Public polls
            </h1>
          </div>

          <Link
            href="/dashboard/polls/new"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#123b22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:px-5 sm:text-sm"
          >
            <PlusIcon size={17} weight="bold" aria-hidden="true" />

            <span className="hidden sm:inline">Create a ballot</span>

            <span className="sm:hidden">Create</span>
          </Link>
        </div>
      </header>

      {/* Feed */}
      <Suspense fallback={<FeedLoading />}>
        <InitialFeed searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function FeedLoading() {
  return (
    <div
      role="status"
      aria-label="Loading public polls"
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* Reserve space for the feed toolbar */}
      <div
        aria-hidden="true"
        className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-2 lg:px-10"
      >
        <div className="h-3 w-16 rounded-full bg-stone-300/50 motion-safe:animate-pulse" />

        <div className="h-9 w-28 rounded-lg border border-stone-300/50 bg-stone-200/50 motion-safe:animate-pulse" />
      </div>

      <div className="flex min-h-0 flex-1 items-stretch justify-center px-4 pb-5 pt-2 lg:px-16 xl:px-24">
        <div className="w-full max-w-6xl lg:h-full">
          <PollCardSkeleton />
        </div>
      </div>
    </div>
  );
}

async function InitialFeed({ searchParams }: { searchParams: SearchParams }) {
  const priorityId = parsePriorityId((await searchParams).id);

  const [page, pinned] = await Promise.all([
    fetchFeedPage().catch(() => undefined),

    priorityId === null
      ? Promise.resolve(null)
      : fetchPriorityPoll(priorityId).catch(() => undefined),
  ]);

  return (
    <PollsFeed
      key={priorityId ?? "all"}
      priorityId={priorityId}
      initialPage={page}
      initialPinned={pinned}
    />
  );
}
