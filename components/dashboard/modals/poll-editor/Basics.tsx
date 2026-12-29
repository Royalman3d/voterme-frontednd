"use client";

import Field from "@/components/ui/Field";
import Section from "@/components/ui/Section";
import { Cover } from "./Cover";
import { input } from "./model";
import type { Editor } from "./usePollEditor";
export function Basics({
  form,
  titleId,
  errors,
  setField,
  categories,
  busy,
  changeImage,
  clearImage,
  action,
}: Pick<
  Editor,
  | "form"
  | "titleId"
  | "errors"
  | "setField"
  | "categories"
  | "busy"
  | "changeImage"
  | "clearImage"
  | "action"
>) {
  return (
    <Section title="Basics">
      <Field
        id={`${titleId}-title`}
        label="Title"
        error={errors.title}
        counter={`${form.title.length}/200`}
      >
        <input
          id={`${titleId}-title`}
          value={form.title}
          maxLength={200}
          className={input}
          aria-invalid={Boolean(errors.title)}
          onChange={(e) => setField("title", e.target.value)}
          placeholder="Name this ballot"
        />
      </Field>
      <Field
        id={`${titleId}-category`}
        label="Category"
        error={errors.category}
      >
        <select
          id={`${titleId}-category`}
          value={form.category}
          className={input}
          aria-invalid={Boolean(errors.category)}
          onChange={(e) => setField("category", e.target.value)}
        >
          {!form.category && <option value="">Select category</option>}
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </Field>
      <Cover
        id={`${titleId}-cover`}
        url={form.thumbUrl}
        busy={busy}
        uploading={action === "upload"}
        onFile={changeImage}
        onRemove={clearImage}
      />
    </Section>
  );
}
