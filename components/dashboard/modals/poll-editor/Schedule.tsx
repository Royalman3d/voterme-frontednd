"use client";

import Field from "@/components/ui/Field";
import Section from "@/components/ui/Section";
import { input } from "./model";
import type { Editor } from "./usePollEditor";
export function Schedule({
  form,
  titleId,
  errors,
  setField,
  opensLocked,
}: Pick<Editor, "form" | "titleId" | "errors" | "setField" | "opensLocked">) {
  return (
    <Section
      title="Schedule"
      hint="Times use your local timezone. Leave blank for an untimed poll."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id={`${titleId}-opens`}
          label="Opens"
          optional
          error={errors.opensAt}
        >
          <input
            id={`${titleId}-opens`}
            type="datetime-local"
            value={form.opensAt}
            disabled={opensLocked}
            aria-invalid={Boolean(errors.opensAt)}
            className={input}
            onChange={(e) => setField("opensAt", e.target.value)}
          />
        </Field>
        <Field
          id={`${titleId}-closes`}
          label="Closes"
          optional
          error={errors.closesAt}
        >
          <input
            id={`${titleId}-closes`}
            type="datetime-local"
            value={form.closesAt}
            aria-invalid={Boolean(errors.closesAt)}
            className={input}
            onChange={(e) => setField("closesAt", e.target.value)}
          />
        </Field>
      </div>
      {opensLocked && (
        <p className="text-xs text-stone-600">
          Opening time cannot be changed once set.
        </p>
      )}
    </Section>
  );
}
