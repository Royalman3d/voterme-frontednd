"use client";

import { PrivateBallot } from "@/services/poll/types";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ballotAvailability, dateMs, formatBallotDate } from "./ballotTime";
import PrivateNotice from "./PrivateNotice";
import UnlockStage, { type UnlockedBallot } from "./UnlockStage";

const BallotStage = dynamic(() => import("./BallotStage"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 lg:px-10 lg:py-14"
    >
      <span className="sr-only">Opening ballot…</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse space-y-5">
        <div className="h-10 w-2/3 rounded-xl bg-stone-200" />
        <div className="h-72 rounded-xl border border-stone-300 bg-white" />
      </div>
    </div>
  ),
});

type BallotSession = {
  poll: PrivateBallot;
  identifier: string;
  code: string | null;
  unlockedAt: number;
};

export default function PrivatePoll({
  pollId,
  initialIdentifier,
}: {
  pollId: number;
  initialIdentifier: string;
}) {
  const [session, setSession] = useState<BallotSession | null>(null);

  function handleUnlocked({ poll, credentials, unlockedAt }: UnlockedBallot) {
    // Only retain the passcode when a vote can be attempted.
    const canVote = ballotAvailability(poll, unlockedAt) === "open";
    setSession({
      poll,
      identifier: credentials.identifier,
      code: canVote ? credentials.code : null,
      unlockedAt,
    });
  }

  if (!session) {
    return (
      <UnlockStage
        pollId={pollId}
        initialIdentifier={initialIdentifier}
        onUnlocked={handleUnlocked}
      />
    );
  }

  const { poll, identifier, code, unlockedAt } = session;
  const availability = ballotAvailability(poll, unlockedAt);

  if (availability === "scheduled") {
    const opens = dateMs(poll.opens_at);
    return (
      <PrivateNotice
        title="Voting hasn’t opened yet"
        body={
          opens !== null && opens > unlockedAt
            ? `“${poll.title}” opens on ${formatBallotDate(opens)}. Come back with the same link then.`
            : `“${poll.title}” is not accepting votes yet. Come back with the same link later.`
        }
      />
    );
  }

  if (availability === "closed") {
    return (
      <PrivateNotice
        title="Voting has closed"
        body={`“${poll.title}” is no longer accepting votes.`}
      />
    );
  }

  if (availability === "unavailable") {
    return (
      <PrivateNotice
        title="Ballot unavailable"
        body="This ballot is not accepting votes. Contact the organiser for assistance."
      />
    );
  }

  return (
    <BallotStage
      poll={poll}
      identifier={identifier}
      code={code}
      unlockedAt={unlockedAt}
      onVoted={() =>
        setSession((current) =>
          current ? { ...current, code: null } : current,
        )
      }
    />
  );
}
