import type { Stats } from "@/lib/badges";
import type { TeamGoalSelect } from "@/lib/db/schema";
import { builder } from "../builder";

export const TeamGoalType = builder.objectRef<TeamGoalSelect & { saved: number }>("TeamGoal").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    title: t.exposeString("title"),
    icon: t.string({ resolve: (g) => g.icon ?? "" }),
    target: t.exposeInt("target"),
    saved: t.exposeInt("saved"),
  }),
});

export const StatsType = builder.objectRef<Stats>("Stats").implement({
  fields: (t) => ({
    chores: t.exposeInt("chores"),
    bestWeek: t.exposeInt("bestWeek"),
    points: t.exposeInt("points"),
    rewards: t.exposeInt("rewards"),
    team: t.exposeInt("team"),
  }),
});
