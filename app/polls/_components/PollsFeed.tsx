"use client";

import {
  fetchFeedPage,
  fetchPriorityPoll,
  type FeedPage,
  type FeedPoll,
} from "@/services/poll/feed";
import { queryKeys } from "@/services/queryKeys";
import { PollCardSkeleton } from "@/components/skeletons/PollCardSkeleton";
import { POLL_CATEGORIES } from "@/lib/data.poll";
import { withStatus } from "@/lib/pollStatus";
import { usePollClock } from "@/lib/usePollClock";
import { CaretDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { PollCard } from "./PollCard";

export function PollsFeed({
  priorityId,
  initialPage,
  initialPinned,
}: {
  priorityId: number | null;
  initialPage?: FeedPage;
  initialPinned?: FeedPoll | null;
}) {
  const feed = useInfiniteQuery({
    queryKey: queryKeys.polls.feed,
    queryFn: ({ pageParam, signal }) => fetchFeedPage(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (page) => page.nextOffset ?? undefined,
    initialData: initialPage
      ? { pages: [initialPage], pageParams: [0] }
      : undefined,
    staleTime: 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
  const pinned = useQuery({
    queryKey: queryKeys.polls.priority(priorityId),
    queryFn: ({ signal }) =>
      priorityId === null
        ? Promise.resolve(null)
        : fetchPriorityPoll(priorityId, signal),
    initialData: initialPinned,
    enabled: priorityId !== null,
    staleTime: 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
  const [category, setCategory] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const {
    data,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = feed;

  const allPolls = useMemo(() => {
    const rows = [...(data?.pages.flatMap((page) => page.items) ?? [])];
    if (pinned.data) rows.unshift(pinned.data);
    const seen = new Set<number>();
    const unique = rows.filter((poll) => {
      if (seen.has(poll.id)) return false;
      seen.add(poll.id);
      return true;
    });
    // Preserve the requested poll at the front even if it is in a later batch.
    const index = unique.findIndex((poll) => poll.id === priorityId);
    if (index > 0) unique.unshift(...unique.splice(index, 1));
    return unique;
  }, [data, pinned.data, priorityId]);
  const categories = POLL_CATEGORIES.filter((cat) => cat !== "All");
  const now = usePollClock(allPolls);
  const polls = useMemo(
    () =>
      allPolls
        .filter((p) => !category || p.category === category)
        .map((p) => (now === null ? p : withStatus(p, now))),
    [allPolls, category, now],
  );
  const current = Math.max(
    0,
    polls.findIndex((p) => p.id === activeId),
  );

  // The actual visible cards, not every loaded poll, drive vote checks.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const visible = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(
            entry.target,
            entry.isIntersecting ? entry.intersectionRect.height : 0,
          );
        }
        const top = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
        if (top && top[1] > 0)
          setActiveId(Number((top[0] as HTMLElement).dataset.pollId));
      },
      { root, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    root
      .querySelectorAll("[data-poll-id]")
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [polls]);

  const lastPage = data?.pages[data.pages.length - 1];
  // In a filtered feed, stop automatic scanning after a batch without new matches.
  const previousIds = new Set(
    (data?.pages ?? [])
      .slice(0, -1)
      .flatMap((page) => page.items.map((p) => p.id)),
  );
  const lastPageAddsPolls = Boolean(
    lastPage?.items.some(
      (p) => (!category || p.category === category) && !previousIds.has(p.id),
    ),
  );

  useEffect(() => {
    const root = scrollRef.current;
    const more = moreRef.current;
    if (
      !root ||
      !more ||
      !hasNextPage ||
      !lastPageAddsPolls ||
      isFetchingNextPage ||
      isFetchNextPageError
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void fetchNextPage({ cancelRefetch: false });
        }
      },
      { root, rootMargin: "0px 0px 1000px 0px" },
    );
    observer.observe(more);
    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    lastPageAddsPolls,
    isFetchingNextPage,
    isFetchNextPageError,
    polls.length,
  ]);

  function scrollTo(index: number) {
    const poll = polls[index];
    if (!poll) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scrollRef.current
      ?.querySelector(`[data-poll-id="${poll.id}"]`)
      ?.scrollIntoView({
        behavior: reduceMotion ? "instant" : "smooth",
        block: "start",
      });
  }

  function next() {
    if (current < polls.length - 1) scrollTo(current + 1);
    else if (hasNextPage && !isFetchingNextPage)
      void fetchNextPage({ cancelRefetch: false });
  }

  if (feed.isLoading && !polls.length)
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-4">
        <div className="w-full max-w-6xl lg:h-full">
          <PollCardSkeleton />
        </div>
      </div>
    );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-7xl flex-none items-center justify-between gap-4 px-6 py-2 lg:px-10">
        <p className="text-xs text-stone-500">
          {polls.length ? `Poll ${current + 1}` : "Public feed"}
        </p>
        <select
          value={category}
          aria-label="Filter loaded polls by category"
          onChange={(event) => {
            setCategory(event.target.value);
            setActiveId(null);
            scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
          }}
          className="max-w-52 rounded-lg border border-stone-200 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">All polls</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      {priorityId !== null &&
        pinned.isError &&
        !allPolls.some((p) => p.id === priorityId) && (
          <p className="px-6 pb-2 text-xs text-stone-500">
            Couldn&apos;t load the shared poll.{" "}
            <button onClick={() => void pinned.refetch()} className="underline">
              Retry
            </button>
          </p>
        )}
      <div className="relative min-h-0 flex-1">
        <div
          ref={scrollRef}
          tabIndex={0}
          aria-label="Browse polls"
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === "ArrowDown" || event.key === "PageDown") {
              event.preventDefault();
              next();
            }
            if (event.key === "ArrowUp" || event.key === "PageUp") {
              event.preventDefault();
              scrollTo(current - 1);
            }
          }}
          className="relative h-full snap-y snap-proximity overflow-y-auto overscroll-y-contain outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 lg:snap-mandatory scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {polls.map((poll, i) => (
            <div
              key={poll.id}
              data-poll-id={poll.id}
              className="flex min-h-[80dvh] snap-start items-stretch justify-center px-4 pb-5 pt-2 lg:h-full lg:[content-visibility:auto] lg:px-16 xl:px-24"
            >
              <div className="w-full max-w-6xl lg:h-full">
                <PollCard
                  poll={poll}
                  first={i === 0}
                  shouldCheckVote={i === current || i === current + 1}
                />
              </div>
            </div>
          ))}
          <div ref={moreRef} aria-hidden="true" className="h-px" />
          <div className="flex min-h-24 snap-end flex-col items-center justify-center gap-3 px-4 pb-20 pt-4 text-sm text-stone-500">
            {feed.isError && !data ? (
              <>
                <p role="alert">Couldn&apos;t load polls.</p>
                <button
                  className="rounded-full border border-stone-300 px-4 py-2"
                  onClick={() => void feed.refetch()}
                >
                  Retry
                </button>
              </>
            ) : isFetchingNextPage ? (
              <p role="status">Loading more polls…</p>
            ) : hasNextPage ? (
              <button
                className="rounded-full border border-stone-300 px-4 py-2"
                onClick={() => void fetchNextPage({ cancelRefetch: false })}
              >
                {isFetchNextPageError
                  ? "Retry loading polls"
                  : "Load more polls"}
              </button>
            ) : (
              <p>
                {polls.length
                  ? "You're all caught up."
                  : "No polls in this category."}
              </p>
            )}
          </div>
        </div>
        {polls.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center lg:inset-x-auto lg:bottom-auto lg:right-5 lg:top-1/2 lg:-translate-y-1/2">
            <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-stone-300 bg-[#f5f1ea]/95 p-1 lg:flex-col">
              <button
                type="button"
                aria-label="Previous poll"
                disabled={current === 0}
                onClick={() => scrollTo(current - 1)}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-white disabled:opacity-30"
              >
                <CaretUpIcon weight="bold" size={15} />
              </button>
              <span className="px-2 text-sm font-semibold tabular-nums">
                {current + 1}
              </span>
              <button
                type="button"
                aria-label="Next poll"
                disabled={
                  current >= polls.length - 1 &&
                  (!hasNextPage || isFetchingNextPage)
                }
                onClick={next}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-white disabled:opacity-30"
              >
                <CaretDownIcon weight="bold" size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
