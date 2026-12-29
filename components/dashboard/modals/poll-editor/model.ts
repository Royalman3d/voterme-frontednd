import {
  CreatePollOptionSchema,
  PollCreateSchema,
  type Poll,
  type PollUpdate,
} from "@/services/poll/typestypes";
import { isAxiosError } from "axios";
import z from "zod";
export type FormState = {
  title: string;
  question: string;
  category: string;
  context: string;
  tags: string;
  thumbUrl: string;
  options: { key: number; label: string }[];
  opensAt: string;
  closesAt: string;
  private: boolean;
  anonymous: boolean;
};

export type Props = {
  open: boolean;
  onClose: () => void;
  poll?: Poll;
  onSaved?: (poll: Poll) => void;
};

export const input =
  "w-full rounded-xl border border-stone-300 bg-[#f7f8f5] px-3.5 py-3 text-base text-stone-950 outline-none placeholder:text-stone-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15 disabled:opacity-60 sm:text-sm";
export const secondary =
  "min-h-11 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-stone-100 disabled:opacity-50";
export const dateField = z
  .string()
  .refine(
    (value) => !value || Number.isFinite(Date.parse(value)),
    "Enter a valid date."
  );
// Form-specific constraints extend the existing API schemas. The form uses
// local dates and editable option rows; the API receives the shared DTOs.
export const formSchema = PollCreateSchema.pick({
  title: true,
  question: true,
  category: true,
  context: true,
  options: true,
})
  .extend({
    title: PollCreateSchema.shape.title
      .trim()
      .min(1, "Enter a title.")
      .max(200),
    question: PollCreateSchema.shape.question
      .trim()
      .min(1, "Enter a question.")
      .max(2000),
    category: PollCreateSchema.shape.category
      .trim()
      .min(1, "Choose a category."),
    context: z.string().trim().max(5000),
    options: z
      .array(
        CreatePollOptionSchema.extend({
          label: CreatePollOptionSchema.shape.label
            .trim()
            .min(1, "Fill in every option."),
        })
      )
      .min(2, "Add at least two options."),
    opensAt: dateField,
    closesAt: dateField,
  })
  .superRefine(({ options }, ctx) => {
    const labels = options.map(({ label }) => label.toLowerCase());
    if (new Set(labels).size !== labels.length) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Option labels must be unique.",
      });
    }
  });

export function toLocal(date: string | null | undefined) {
  if (!date) return "";
  const d = new Date(date);
  if (!Number.isFinite(d.getTime())) return "";
  // The datetime-local control expects the user's local timezone, not UTC.
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function fromLocal(date: string) {
  return date ? new Date(date).toISOString() : null;
}

export function initialForm(poll?: Poll): FormState {
  return {
    title: poll?.title ?? "",
    question: poll?.question ?? "",
    category: poll?.category ?? "",
    context: poll?.context ?? "",
    tags: poll?.tags?.join(", ") ?? "",
    thumbUrl: poll?.thumb_url ?? "",
    options: (poll
      ? [...poll.options]
          .sort((a, b) => a.position - b.position)
          .map((option) => option.label)
      : ["", ""]
    ).map((label, key) => ({ key, label })),
    opensAt: toLocal(poll?.opens_at),
    closesAt: toLocal(poll?.closes_at),
    private: poll?.private ?? false,
    anonymous: poll?.anonymous ?? true,
  };
}

export function tags(value: string) {
  return [
    ...new Set(
      value
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
}

export function patchFor(base: FormState, form: FormState): PollUpdate {
  const patch: PollUpdate = {};
  for (const field of ["title", "question", "category", "context"] as const) {
    if (form[field].trim() !== base[field].trim())
      patch[field] = form[field].trim();
  }
  if (JSON.stringify(tags(base.tags)) !== JSON.stringify(tags(form.tags)))
    patch.tags = tags(form.tags);
  if (base.thumbUrl !== form.thumbUrl) patch.thumb_url = form.thumbUrl || null;

  if (
    base.opensAt !== form.opensAt &&
    (!form.opensAt || Number.isFinite(Date.parse(form.opensAt)))
  )
    patch.opens_at = fromLocal(form.opensAt);
  if (
    base.closesAt !== form.closesAt &&
    (!form.closesAt || Number.isFinite(Date.parse(form.closesAt)))
  )
    patch.closes_at = fromLocal(form.closesAt);
  return patch;
}

export function uncertain(error: unknown) {
  return (
    !isAxiosError(error) ||
    !error.response ||
    error.response.status >= 500 ||
    error.response.status === 408
  );
}
