"use client";

import Field from "@/components/ui/Field";
import Section from "@/components/ui/Section";
import { input } from "./model";
import type { Editor } from "./usePollEditor";
export function Question({
  form,
  titleId,
  errors,
  setField,
}: Pick<Editor, "form" | "titleId" | "errors" | "setField">) {
  return (
    <Section title="The question">
      <Field
        id={`${titleId}-question`}
        label="Question"
        error={errors.question}
        counter={`${form.question.length}/2000`}
      >
        <textarea
          id={`${titleId}-question`}
          rows={3}
          value={form.question}
          maxLength={2000}
          className={input}
          aria-invalid={Boolean(errors.question)}
          onChange={(e) => setField("question", e.target.value)}
          placeholder="What exactly is being decided?"
        />
      </Field>
      <Field
        id={`${titleId}-context`}
        label="Context (optional)"
        error={errors.context}
        counter={`${form.context.length}/5000`}
      >
        <textarea
          id={`${titleId}-context`}
          rows={3}
          value={form.context}
          maxLength={5000}
          className={input}
          aria-invalid={Boolean(errors.context)}
          onChange={(e) => setField("context", e.target.value)}
          placeholder="Background voters need before deciding"
        />
      </Field>
      <Field id={`${titleId}-tags`} label="Tags" optional>
        <input
          id={`${titleId}-tags`}
          value={form.tags}
          className={input}
          onChange={(e) => setField("tags", e.target.value)}
          placeholder="budget, ward-4"
        />
      </Field>
    </Section>
  );
}
