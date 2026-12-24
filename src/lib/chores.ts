export type ChoreState = "todo" | "waiting" | "done" | "retry";

type Attempt = { status: string; submittedAt: Date };

/** Monday 00:00 of the week `date` falls in. */
export function weekStart(date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** When the current turn of a chore began. null = one-off chore, so it only ever has one turn. */
export function turnStart(recurringType: string, now = new Date()): Date | null {
  if (recurringType === "weekly") return weekStart(now);
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (recurringType === "daily") return d;
  if (recurringType === "monthly") {
    d.setDate(1);
    return d;
  }
  return null;
}

/** Where a child stands with a chore this turn, going by their latest attempt. */
export function choreState(recurringType: string, attempts: Attempt[], now = new Date()): ChoreState {
  const start = turnStart(recurringType, now);
  const latest = attempts
    .filter((a) => !start || a.submittedAt >= start)
    .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime())[0];
  if (!latest) return "todo";
  if (latest.status === "approved") return "done";
  return latest.status === "rejected" ? "retry" : "waiting";
}
