export type ChoreState = "todo" | "waiting" | "done" | "retry";

type Attempt = { status: string; submittedAt: Date };

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** 0 = Monday, like DAYS. */
export const weekday = (date = new Date()) => (date.getDay() + 6) % 7;

/** Monday 00:00 of the week `date` falls in. */
export function weekStart(date = new Date()): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - weekday(d));
  return d;
}

/** "2026-12-24" in local time, so days compare as text. */
export const isoDay = (date = new Date()) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

export const isPaused = (pausedUntil: string | null, now = new Date()) => !!pausedUntil && isoDay(now) < pausedUntil;

export const PARTS = [
  { id: "morning", label: "Morning", from: 0 },
  { id: "afternoon", label: "After school", from: 12 },
  { id: "evening", label: "Bedtime", from: 18 },
] as const;
export type PartOfDay = (typeof PARTS)[number]["id"];
export const partNow = (now = new Date()): PartOfDay => PARTS.findLast((p) => now.getHours() >= p.from)!.id;

type Schedule = { recurringType: string; days: number[] | null; rotation: string | null; rotationOffset: number };

/** Days only count for daily chores. The others are up for their whole week or month. */
export const isOnDay = (chore: Pick<Schedule, "recurringType" | "days">, now = new Date()) =>
  chore.recurringType !== "daily" || !chore.days?.length || chore.days.includes(weekday(now));

/** Goes up by one each time the chore moves on to the next child. On a day it is off, this is already the next time it is on. */
export function turnNumber({ rotation, days }: Pick<Schedule, "rotation" | "days">, now = new Date()): number {
  if (rotation === "month") return now.getFullYear() * 12 + now.getMonth();
  // Rounded, because a week with a clock change is an hour longer or shorter.
  const week = Math.round((weekStart(now).getTime() - new Date(2024, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
  if (rotation === "week") return week;
  // Only days the chore is on count, or two children sharing Mondays and Wednesdays would not alternate.
  const on = days?.length ? days : [0, 1, 2, 3, 4, 5, 6];
  return week * on.length + on.filter((d) => d < weekday(now)).length;
}

/** Which of the children sharing a chore has it now, or next. null = no turns, everybody does their own. */
export function whoseTurn<T>(chore: Schedule, sharing: T[], now = new Date()): T | null {
  if (!chore.rotation || chore.recurringType === "none" || sharing.length === 0) return null;
  return sharing[mod(turnNumber(chore, now) + chore.rotationOffset, sharing.length)];
}

/** The offset that gives the chore to child number `index` of `count` right now. */
export const offsetFor = (chore: Pick<Schedule, "rotation" | "days">, index: number, count: number, now = new Date()) =>
  mod(index - turnNumber(chore, now), count);

const mod = (n: number, by: number) => ((n % by) + by) % by;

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
