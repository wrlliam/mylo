"use client";

import { useState } from "react";
import { Section } from "@/components/app/page";
import { Button } from "@/components/ui/button";
import { control } from "@/components/ui/input";
import { useGql, useGqlMutation } from "@/lib/graphql/client";
import { IDEA_LENGTH } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Only there while ALPHA_MODE is on. */
export function IdeaBox() {
  const [idea, setIdea] = useState("");
  const { data } = useGql<{ alphaMode: boolean }>(`query { alphaMode }`);
  const send = useGqlMutation<{ idea: string }>(`mutation ($idea: String!) { sendIdea(idea: $idea) }`, "Thanks, your idea is sent");

  if (!data?.alphaMode) return null;
  return (
    <Section title="Suggest an idea" aside="Mylo is in alpha" className="border-t">
      <form
        className="grid max-w-2xl gap-3 px-4 py-5 sm:px-6"
        onSubmit={(e) => {
          e.preventDefault();
          send.mutate({ idea }, { onSuccess: () => setIdea("") });
        }}
      >
        <textarea
          aria-label="Your idea"
          aria-describedby="idea-note"
          placeholder="What should Mylo do better?"
          rows={3}
          maxLength={IDEA_LENGTH}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          className={cn(control, "h-auto resize-y py-2")}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p id="idea-note" className="text-[13px] text-muted">
            Goes to the people who make Mylo, without your name
          </p>
          <Button type="submit" disabled={!idea.trim() || send.isPending}>
            {send.isPending ? "Sending" : "Send idea"}
          </Button>
        </div>
      </form>
    </Section>
  );
}
