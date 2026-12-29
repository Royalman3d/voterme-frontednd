import type { PollStatus } from "@/services/poll/types";
import {
  ChartBarHorizontalIcon,
  GearSixIcon,
  ShieldWarningIcon,
  SquaresFourIcon,
} from "@phosphor-icons/react/dist/ssr";

export type Tab = "All" | "Live" | "Closed";
export const TABS: Tab[] = ["All", "Live", "Closed"];

// UI tab → backend status(es). Archived has no tab; it only shows under "All".
export const TAB_TO_STATUSES: Record<
  Exclude<Tab, "All">,
  readonly PollStatus[]
> = {
  Live: ["open"],
  Closed: ["closed"],
} as const;

export const DASHBOARD_NAV = [
  {
    label: "Overview",
    icon: SquaresFourIcon,
    to: "/dashboard",
  },
  {
    label: "Polls",
    icon: ChartBarHorizontalIcon,
    to: "/dashboard/polls",
  },
  {
    label: "Analytics",
    icon: ShieldWarningIcon,
    to: "/dashboard/analytics",
  },
  {
    label: "Settings",
    icon: GearSixIcon,
    to: "/dashboard/settings",
  },
];
