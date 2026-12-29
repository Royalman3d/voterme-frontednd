"use client";

import { LockIcon, UserMinusIcon } from "@phosphor-icons/react";
import { PreviewImage } from "./Cover";
import { type FormState } from "./model";
export function Preview({ form }: { form: FormState }) {
  const filled = form.options.filter((option) => option.label.trim());
  const closes =
    form.closesAt && Number.isFinite(Date.parse(form.closesAt))
      ? new Date(form.closesAt).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        })
      : "";
  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="relative bg-[#153c27] text-white">
        <PreviewImage key={form.thumbUrl} url={form.thumbUrl} />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#092015]/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-4 text-xs">
          <span className="rounded-full bg-black/50 px-3 py-1">
            {form.category || "Category"}
          </span>
          <span>{closes ? `Closes ${closes}` : "No close date"}</span>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-3 text-xs text-stone-600">
          {form.anonymous && (
            <span className="inline-flex items-center gap-1">
              <UserMinusIcon size={14} /> Anonymous
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            {form.private && <LockIcon size={14} />}
            {form.private ? "Private" : "Public"}
          </span>
        </div>
        <h4 className="break-words font-display text-xl font-semibold tracking-tight">
          {form.question.trim() || form.title.trim() || "Your question"}
        </h4>
        {form.context.trim() && (
          <p className="whitespace-pre-wrap break-words text-sm text-stone-600">
            {form.context.trim()}
          </p>
        )}
        <ul className="space-y-2">
          {filled.map((option) => (
            <li
              key={option.key}
              className="flex items-center gap-3 rounded-xl border border-stone-200 bg-[#f7f8f5] p-3 text-sm"
            >
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full border border-stone-400"
              />
              <span className="break-words">{option.label.trim()}</span>
            </li>
          ))}
        </ul>
        {!filled.length && (
          <p className="text-sm text-stone-500">Options will appear here.</p>
        )}
      </div>
    </div>
  );
}
