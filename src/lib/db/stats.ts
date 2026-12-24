import { and, eq, sum } from "drizzle-orm";
import { bestWeek, type Stats } from "@/lib/badges";
import { db } from "@/lib/db";
import { choreCompletion, pointTransaction, rewardRedemption } from "@/lib/db/schema";

export async function childStats(childId: string): Promise<Stats> {
  const [done, points, rewards] = await Promise.all([
    db
      .select({ at: choreCompletion.submittedAt })
      .from(choreCompletion)
      .where(and(eq(choreCompletion.childId, childId), eq(choreCompletion.status, "approved"))),
    db
      .select({ type: pointTransaction.referenceType, total: sum(pointTransaction.amount) })
      .from(pointTransaction)
      .where(eq(pointTransaction.childId, childId))
      .groupBy(pointTransaction.referenceType),
    db.$count(rewardRedemption, and(eq(rewardRedemption.childId, childId), eq(rewardRedemption.status, "approved"))),
  ]);
  const total = (type: string) => Number(points.find((p) => p.type === type)?.total ?? 0);
  return {
    chores: done.length,
    bestWeek: bestWeek(done.map((d) => d.at)),
    points: total("chore"),
    rewards,
    team: -total("team"), // what they put in left their balance
  };
}
