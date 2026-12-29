import type { Poll } from "@/services/poll/types";
import { TAB_TO_STATUSES, type Tab } from "./tabs";

export function pollCollection<T extends Pick<Poll, "status" | "title">>(
  polls: readonly T[],
  tab: Tab,
  search = ""
) {
  const counts: Record<Tab, number> = {
    All: polls.length,
    Live: 0,
    Closed: 0,
  };
  const query = search.trim().toLowerCase();
  const filtered = polls.filter((poll) => {
    for (const key of ["Live", "Closed"] as const) {
      if (TAB_TO_STATUSES[key].includes(poll.status)) counts[key]++;
    }
    return (
      (tab === "All" || TAB_TO_STATUSES[tab].includes(poll.status)) &&
      poll.title.toLowerCase().includes(query)
    );
  });
  return { counts, filtered };
}
