"use client";
import { pollCollection } from "./pollCollection";

import { PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";

import { useDeletePoll, useMyPolls } from "@/api/poll/hooks";
import DeletePollAction from "@/components/dashboard/forms/DeletePollAction";
import { PollRow } from "@/components/dashboard/lists/PollRow";
import Stat from "@/components/dashboard/StatCard";
import { totalVotes } from "@/lib/helpers/service";
import dynamic from "next/dynamic";
import { DASHBOARD_CARD } from "./style";
import { TABS, type Tab } from "./tabs";

const PollModal = dynamic(
  () =>
    import("@/components/dashboard/modals/PollModal").then((m) => m.PollModal),
  { ssr: false },
);

const FETCH_LIMIT = 100;
const VISIBLE_ROWS = 5;

export function Overview() {
  const [tab, setTab] = useState<Tab>("All");
  const [pollModalOpen, setPollModalOpen] = useState(false);

  const {
    data: myPolls = [],
    isLoading,
    isError,
    refetch,
  } = useMyPolls({
    limit: FETCH_LIMIT,
  });

  type PollItem = (typeof myPolls)[number];

  const [editPoll, setEditPoll] = useState<PollItem | null>(null);
  const [deletePoll, setDeletePoll] = useState<PollItem | null>(null);

  const deletion = useDeletePoll();

  // ---- modal handlers ----

  const openCreateModal = () => {
    setEditPoll(null);
    setPollModalOpen(true);
  };

  const closePollModal = () => {
    setPollModalOpen(false);
    setEditPoll(null);
  };

  const closeDeleteModal = () => {
    if (deletion.isPending) return;

    setDeletePoll(null);
    deletion.reset();
  };

  const handleDelete = () => {
    if (!deletePoll || deletion.isPending) return;

    deletion.mutate(deletePoll.id, {
      onSuccess: () => {
        setDeletePoll(null);
      },
    });
  };

  const { counts, filtered } = pollCollection(myPolls, tab);
  const visible = filtered.slice(0, VISIBLE_ROWS);
  const totalVotesCast = myPolls.reduce(
    (sum, poll) => sum + totalVotes(poll),
    0,
  );

  // ---- loading ----

  if (isLoading) {
    return (
      <section className="mx-auto w-full max-w-6xl">
        <div className="animate-pulse space-y-6">
          <div className="h-5 w-24 rounded-full bg-[#e6ebe3]" />
          <div className="h-10 w-72 rounded-xl bg-[#e6ebe3]" />

          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-xl bg-[#e6ebe3]" />
            ))}
          </div>

          <div className="mt-8">
            <div className="h-72 rounded-card bg-[#e6ebe3]" />
          </div>
        </div>
      </section>
    );
  }

  // ---- error ----

  if (isError && myPolls.length === 0) {
    return (
      <section className="mx-auto w-full max-w-6xl">
        <div className="rounded-card border border-red-200 bg-red-50 px-6 py-6 text-sm text-red-800">
          <p className="font-semibold">Couldn&apos;t load your polls.</p>

          <p className="mt-1 text-red-700">
            Check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 rounded-xl bg-forest px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-forest-deep"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  // ---- loaded ----

  return (
    <>
      <section className="mx-auto w-full max-w-6xl">
        {/* Live indicator */}

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce9dc] bg-forestTint px-3 py-1.5 text-[10px] font-semibold tracking-normal text-[#386447]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                counts.Live > 0 ? "bg-[#4f9361]" : "bg-soft"
              }`}
            />

            {counts.Live === 0
              ? "Nothing live"
              : `${counts.Live} ${counts.Live === 1 ? "poll" : "polls"} live`}
          </span>
        </div>

        {/* Greeting + primary action */}

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-ink">
              Welcome back.
            </h1>

            <p className="mt-3 max-w-xl text-[13px] leading-6 text-muted">
              {counts.All === 0
                ? "Set up your first ballot and it will show up here."
                : "Here's where your polls stand right now."}
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-forest-deep"
          >
            <PlusIcon className="h-4 w-4" weight="bold" />
            New poll
          </button>
        </div>

        {/* Stats */}

        <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat
            accent
            label="Live polls"
            value={String(counts.Live)}
            hint={
              counts.Live > 0 ? "Currently accepting votes" : "Nothing live yet"
            }
          />

          <Stat
            label="Votes cast"
            value={totalVotesCast.toLocaleString()}
            hint={
              myPolls.length === FETCH_LIMIT
                ? "Across first 100 polls"
                : "Across your polls"
            }
          />

          <Stat
            label="Closed"
            value={String(counts.Closed)}
            hint="Voting ended"
          />
        </div>

        {/* Background refetch error */}

        {isError && myPolls.length > 0 && (
          <div
            role="alert"
            className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
          >
            <span>Couldn&apos;t refresh your polls. Showing cached data.</span>

            <button
              type="button"
              onClick={() => void refetch()}
              className="shrink-0 font-semibold hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Polls */}

        <div className="mt-6">
          <section className={`${DASHBOARD_CARD} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-6">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
                Your polls
              </h2>

              <Link
                href="/dashboard/polls"
                className="text-[12px] font-semibold text-[#326343] transition hover:text-forest"
              >
                View all
              </Link>
            </div>

            {/* Tabs */}

            <div className="mt-4 flex flex-wrap items-center gap-1.5 px-6">
              {TABS.map((t) => {
                const active = t === tab;

                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    aria-pressed={active}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                      active
                        ? "bg-forestTint text-forest shadow-[inset_0_0_0_1px_#dce9dc]"
                        : "text-muted hover:bg-surface hover:text-ink"
                    }`}
                  >
                    {t}

                    <span className="ml-1.5 text-[11px] tabular-nums text-soft">
                      {counts[t]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Poll rows */}

            <div className="mt-4 border-t border-line">
              {visible.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <p className="text-[13px] text-muted">
                    {tab === "All"
                      ? "You haven't created any polls yet."
                      : `No ${tab.toLowerCase()} polls.`}
                  </p>

                  {tab === "All" && (
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="mt-3 inline-block text-[12px] font-semibold text-[#326343] transition hover:text-forest"
                    >
                      Create your first poll
                    </button>
                  )}
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {visible.map((poll) => (
                    <li key={poll.id}>
                      <PollRow
                        poll={poll}
                        onEdit={() => {
                          setPollModalOpen(false);
                          setEditPoll(poll);
                        }}
                        onDelete={() => {
                          deletion.reset();
                          setDeletePoll(poll);
                        }}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </section>

      {/* Create / Edit poll modal */}

      {(pollModalOpen || editPoll !== null) && (
        <PollModal
          open
          poll={editPoll ?? undefined}
          onClose={closePollModal}
          onSaved={closePollModal}
        />
      )}

      {/* Delete confirmation */}

      {deletePoll && (
        <DeletePollAction
          title={deletePoll.title}
          closeDeleteModal={closeDeleteModal}
          handleDelete={handleDelete}
          deletion={deletion}
        />
      )}
    </>
  );
}
