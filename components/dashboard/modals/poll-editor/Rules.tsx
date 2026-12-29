"use client";

import Section from "@/components/ui/Section";
import Toggle from "@/components/ui/Toggle";
import type { Editor } from "./usePollEditor";
export function Rules({
  form,
  poll,
  setField,
}: Pick<Editor, "form" | "poll" | "setField">) {
  return (
    <Section
      title="Rules"
      hint={poll ? "Voting rules are fixed after creation." : undefined}
    >
      <Toggle
        label="Anonymous votes"
        description="Voter identities are separated from their choices."
        checked={form.anonymous}
        disabled={Boolean(poll)}
        onChange={(value) => setField("anonymous", value)}
      />
      <Toggle
        label="Private poll"
        description="Only eligible voters can access the ballot."
        checked={form.private}
        disabled={Boolean(poll)}
        onChange={(value) => setField("private", value)}
      />
    </Section>
  );
}
