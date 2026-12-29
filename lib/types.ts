export const STATUS_LABEL: Record<string, string> = {
  open: "Live",
  closed: "Closed",
  scheduled: "Scheduled",
  draft: "Draft",
  archived: "Archived",
};

export const STATUS_STYLE = {
  open: "bg-forestTint text-forest",
  scheduled: "bg-amber-50 text-amber-800",
  closed: "bg-stone-100 text-stone-600",
  draft: "bg-stone-100 text-stone-600",
  archived: "bg-stone-100 text-stone-600",
} as const;
