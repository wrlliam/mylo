import { and, eq, isNull, sum } from "drizzle-orm";
import { db } from "@/lib/db";
import { pointTransaction, rewardRedemption, teamGoal } from "@/lib/db/schema";

type Client = Pick<typeof db, "select">;

/** What each child put into a goal. Taking part lowers their balance, so the rows are negative. */
export const teamShares = async (goalId: string, client: Client = db) =>
  (
    await client
      .select({ childId: pointTransaction.childId, total: sum(pointTransaction.amount) })
      .from(pointTransaction)
      .where(and(eq(pointTransaction.referenceType, "team"), eq(pointTransaction.referenceId, goalId)))
      .groupBy(pointTransaction.childId)
  ).map((s) => ({ childId: s.childId, points: -Number(s.total) }));

/** The goal the family is saving for now. With `lock`, nobody else can add to it or end it until the transaction is done. */
export async function openTeamGoal(familyId: string, client: Client = db, lock = false) {
  const query = client
    .select()
    .from(teamGoal)
    .where(and(eq(teamGoal.parentId, familyId), isNull(teamGoal.endedAt)));
  const [goal] = await (lock ? query.for("update") : query);
  if (!goal) return null;
  const shares = await teamShares(goal.id, client);
  return { ...goal, shares, saved: shares.reduce((total, s) => total + s.points, 0) };
}

/** Points promised to reward requests a parent has not answered yet. They are not spendable. */
export async function heldPoints(childId: string, client: Client = db): Promise<number> {
  const [{ held }] = await client
    .select({ held: sum(rewardRedemption.pointsSpent) })
    .from(rewardRedemption)
    .where(and(eq(rewardRedemption.childId, childId), eq(rewardRedemption.status, "pending")));
  return Number(held ?? 0);
}
