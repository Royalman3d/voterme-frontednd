import type { Poll } from "@/services/poll/types";
import {
  PollBallotPreview,
  PollCardFrame,
  PollCardHeader,
  PollCardVisual,
} from "./poll-card/CardParts";
import { IdentifiedPollCard } from "./poll-card/IdentifiedPollCard";
import { PollBallot } from "./poll-card/PollBallot";

export function PollCard({
  poll,
  first,
  shouldCheckVote,
}: {
  poll: Poll;
  first: boolean;
  shouldCheckVote: boolean;
}) {
  // This is the public feed. Private ballots have their own access flow.
  if (poll.private) return null;

  const visual = <PollCardVisual poll={poll} first={first} />;
  const header = <PollCardHeader poll={poll} />;

  if (!poll.anonymous) {
    return (
      <IdentifiedPollCard
        poll={poll}
        shouldCheckVote={shouldCheckVote}
        visual={visual}
        header={header}
        preview={<PollBallotPreview poll={poll} />}
      />
    );
  }

  // No authentication query or gate for public anonymous cards.
  return (
    <PollCardFrame pollId={poll.id} visual={visual} header={header}>
      <PollBallot poll={poll} shouldCheckVote={shouldCheckVote} />
    </PollCardFrame>
  );
}
