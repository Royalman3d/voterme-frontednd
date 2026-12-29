"use client";

import Section from "@/components/ui/Section";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { secondary } from "./model";
import type { Editor } from "./usePollEditor";

export function Options({
  form,
  errors,
  setField,
  canResizeOptions,
  nextKey,
}: Pick<
  Editor,
  "form" | "errors" | "setField" | "canResizeOptions" | "nextKey"
>) {
  return (
    <Section
      title="Options"
      hint={
        canResizeOptions
          ? "Add at least two choices."
          : "Options are fixed after creation."
      }
    >
      {errors.options && (
        <p role="alert" className="text-sm text-red-800">
          {errors.options}
        </p>
      )}
      <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200">
        {form.options.map((option, index) => (
          <li key={option.key} className="flex items-center gap-3 p-3">
            <span
              aria-hidden="true"
              className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#e8f0eb] text-xs font-semibold text-emerald-950"
            >
              {index + 1}
            </span>
            <input
              value={option.label}
              aria-label={`Option ${index + 1}`}
              readOnly={!canResizeOptions}
              aria-invalid={Boolean(errors.options)}
              placeholder={`Option ${index + 1}`}
              onChange={(e) =>
                setField(
                  "options",
                  form.options.map((o) =>
                    o.key === option.key ? { ...o, label: e.target.value } : o,
                  ),
                )
              }
              className="min-w-0 flex-1 rounded-md bg-transparent px-1 py-2 text-base outline-emerald-700 sm:text-sm"
            />
            {canResizeOptions && form.options.length > 2 && (
              <button
                type="button"
                aria-label={`Remove option ${index + 1}`}
                className="grid size-9 place-items-center rounded-lg text-stone-500 hover:bg-red-50 hover:text-red-800"
                onClick={() =>
                  setField(
                    "options",
                    form.options.filter((o) => o.key !== option.key),
                  )
                }
              >
                <TrashIcon size={18} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {canResizeOptions && (
        <button
          type="button"
          className={secondary + " inline-flex items-center gap-2"}
          onClick={() =>
            setField("options", [
              ...form.options,
              { key: nextKey.current+1, label: "" },
            ])
          }
        >
          <PlusIcon size={16} /> Add option
        </button>
      )}
    </Section>
  );
}
