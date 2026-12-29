import { PollStatus } from "@/services/poll/types";
import { RollStatus } from "@/services/votes/types";

export const STATUS_PILL: Record<
  PollStatus,
  { label: string; dot: string; pill: string }
> = {
  draft: {
    label: "Draft",
    dot: "bg-soft",
    pill: "border-line bg-surface text-muted",
  },
  open: {
    label: "Live",
    dot: "bg-[#4f9361]",
    pill: "border-[#dce9dc] bg-forestTint text-[#386447]",
  },
  closed: {
    label: "Closed",
    dot: "bg-[#8b9589]",
    pill: "border-line bg-surface text-muted",
  },
  archived: {
    label: "Archived",
    dot: "bg-[#c4cac1]",
    pill: "border-line bg-surface text-soft",
  },
  scheduled: {
    label: "Scheduled",
    dot: "bg-[#d18b55]",
    pill: "border-[#efe3d3] bg-[#f8f1e6] text-[#8a5f35]",
  },
};

export const DASHBOARD_CARD =
  "rounded-card border border-line bg-card shadow-card";

export const VOTER_STATUS_BADGE: Record<
  RollStatus,
  { label: string; className: string }
> = {
  voted: {
    label: "Voted",
    className: "border-[#dce9dc] bg-forestTint text-[#386447]",
  },
  pending: {
    label: "Pending",
    className: "border-line bg-surface text-muted",
  },
  blocked: {
    label: "Blocked",
    className: "border-red-200 bg-red-50 text-red-700",
  },
  active: {
    label: "Active",
    className: "border-[#dce9dc] bg-orange-100 text-[#386447]",
  },
};
