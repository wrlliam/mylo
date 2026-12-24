import { GraphQLError } from "graphql";
import { IDEA_LENGTH } from "./types";

const PER_HOUR = 5;
const HOUR = 60 * 60 * 1000;

// shortcut: kept in memory, so a restart forgets it and each server counts alone. Move it to a table to run more than one.
const sent = new Map<string, number[]>();

/** Posts an idea to Discord, without saying who sent it. Anyone can sign up, so each parent gets a few per hour. */
export async function postIdea(webhook: string, parentId: string, text: string, now = Date.now()) {
  const idea = text.trim();
  if (!idea || idea.length > IDEA_LENGTH) throw new GraphQLError(`Write 1 to ${IDEA_LENGTH} characters`);
  const recent = (sent.get(parentId) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= PER_HOUR) throw new GraphQLError("That is a lot of ideas. Send the next one in an hour");
  sent.set(parentId, [...recent, now]);

  const response = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // In an embed, "@everyone" is only text.
    body: JSON.stringify({ embeds: [{ title: "New idea for Mylo", description: idea }] }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!response?.ok) {
    sent.set(parentId, recent);
    console.error("Discord did not take an idea, status:", response?.status ?? "no answer");
    throw new GraphQLError("Could not send it. Your text is still here, try again in a minute");
  }
}
