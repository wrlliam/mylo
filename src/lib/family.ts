import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { GraphQLError } from "graphql";
import { db } from "@/lib/db";
import { child, familyInvite, familyMember, user } from "@/lib/db/schema";

const INVITE_DAYS = 7;
const hash = (code: string) => createHash("sha256").update(code).digest("hex");

/** The family a parent looks after: the one they joined, or else their own. */
export async function familyOf(userId: string): Promise<string> {
  const joined = await db.query.familyMember.findFirst({ where: eq(familyMember.userId, userId) });
  return joined?.familyId ?? userId;
}

/** Everyone who can open the parent area, the one who started the family first. */
export async function grownUps(familyId: string) {
  const [owner, members] = await Promise.all([
    db.query.user.findFirst({ where: eq(user.id, familyId) }),
    db.query.familyMember.findMany({
      where: eq(familyMember.familyId, familyId),
      with: { user: true },
      orderBy: familyMember.joinedAt,
    }),
  ]);
  return [owner!, ...members.map((m) => m.user)];
}

/** Makes a code that works once. Only its hash is stored, and an older code stops working. */
export async function createInvite(familyId: string): Promise<string> {
  const code = randomBytes(24).toString("base64url");
  const invite = { codeHash: hash(code), expiresAt: new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000) };
  await db
    .insert(familyInvite)
    .values({ familyId, ...invite })
    .onConflictDoUpdate({ target: familyInvite.familyId, set: invite });
  return code;
}

const open = (code: string) => and(eq(familyInvite.codeHash, hash(code)), gt(familyInvite.expiresAt, new Date()));

/** Name of the parent who sent the invite, or null if the code is wrong, used or too old. */
export async function invitedBy(code: string): Promise<string | null> {
  const [found] = await db
    .select({ name: user.name })
    .from(familyInvite)
    .innerJoin(user, eq(user.id, familyInvite.familyId))
    .where(open(code));
  return found?.name ?? null;
}

export async function acceptInvite(userId: string, code: string) {
  await db.transaction(async (tx) => {
    const [invite] = await tx.delete(familyInvite).where(open(code)).returning();
    if (!invite) throw new GraphQLError("This invite was used or is too old. Ask for a new one");
    if (invite.familyId === userId) throw new GraphQLError("This is your own invite. Send it to someone else");

    // Joining hides whatever is in their own family, so only an empty one can be left behind.
    const [kid, joined, helper] = await Promise.all([
      tx.query.child.findFirst({ where: and(eq(child.parentId, userId), eq(child.isActive, true)) }),
      tx.query.familyMember.findFirst({ where: eq(familyMember.userId, userId) }),
      tx.query.familyMember.findFirst({ where: eq(familyMember.familyId, userId) }),
    ]);
    if (joined) throw new GraphQLError("You already look after a family. Leave it first, in Settings");
    if (kid || helper) throw new GraphQLError("This account already has its own family. Use another email address to join");

    await tx.insert(familyMember).values({ userId, familyId: invite.familyId });
    await tx.delete(familyInvite).where(eq(familyInvite.familyId, userId)); // nobody can join a family that is now left behind
  });
}
