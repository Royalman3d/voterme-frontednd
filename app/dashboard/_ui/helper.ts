import type { DetailTab } from "./PollDetail/types";

export const TAB_TO_HASH: Record<DetailTab, string> = {
  overview: "#overview",
  roll: "#voter-roll",
};

export function parseTabFromHash(hash: string, isPrivate: boolean): DetailTab {
  const normalized = hash.replace(/^#/, "").toLowerCase();
  if (normalized === "voter-roll" && isPrivate) {
    return "roll";
  }
  return "overview";
}
