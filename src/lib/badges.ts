import { isoDay, weekStart } from "./chores";

/** What a child has done since the start. Badges and the buddy grow from it, so nothing about them is stored. */
export type Stats = {
  /** Chores a parent approved, or that needed no check. */
  chores: number;
  /** Most days with a finished chore in one week, Monday to Sunday. */
  bestWeek: number;
  /** Points ever earned with chores. */
  points: number;
  /** Rewards they got. */
  rewards: number;
  /** Points put into team goals. */
  team: number;
};

export const NO_STATS: Stats = { chores: 0, bestWeek: 0, points: 0, rewards: 0, team: 0 };

export type Badge = { id: string; name: string; hint: string; icon: string; of: keyof Stats; need: number };

/** `{points}` becomes what this child calls points. */
export const BADGES: Badge[] = [
  { id: "first", name: "First one", hint: "Finish a chore", icon: "🌱", of: "chores", need: 1 },
  { id: "ten", name: "Ten done", hint: "Finish 10 chores", icon: "🖐️", of: "chores", need: 10 },
  { id: "fifty", name: "Fifty done", hint: "Finish 50 chores", icon: "💪", of: "chores", need: 50 },
  { id: "hundred", name: "A hundred", hint: "Finish 100 chores", icon: "💯", of: "chores", need: 100 },
  { id: "legend", name: "Legend", hint: "Finish 365 chores", icon: "🏆", of: "chores", need: 365 },
  { id: "five-days", name: "Good week", hint: "Help on 5 days of one week", icon: "🚀", of: "bestWeek", need: 5 },
  { id: "full-week", name: "Full week", hint: "Help every day, Monday to Sunday", icon: "🌈", of: "bestWeek", need: 7 },
  { id: "points-100", name: "Collector", hint: "Earn 100 {points}", icon: "🐿️", of: "points", need: 100 },
  { id: "points-1000", name: "Treasure", hint: "Earn 1000 {points}", icon: "🐉", of: "points", need: 1000 },
  { id: "reward", name: "Treat time", hint: "Get your first reward", icon: "🎁", of: "rewards", need: 1 },
  { id: "team", name: "Team player", hint: "Put {points} in the team goal", icon: "🤝", of: "team", need: 1 },
];

export const earnedBadges = (stats: Stats) => BADGES.filter((b) => stats[b.of] >= b.need);

/** The most different days with something done that fall in one week. */
export function bestWeek(done: Date[]): number {
  const weeks = new Map<string, Set<string>>();
  for (const date of done) {
    const week = isoDay(weekStart(date));
    weeks.set(week, (weeks.get(week) ?? new Set()).add(isoDay(date)));
  }
  return Math.max(0, ...[...weeks.values()].map((days) => days.size));
}
