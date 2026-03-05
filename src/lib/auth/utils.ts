import { db } from "../db";
import {
  parentAccount,
  ParentAccountSelect,
  session,
  SessionSelect,
  user,
  UserAccountSelect,
} from "../db/schema";
import { eq } from "drizzle-orm";

export const getAccountFromIdHeader = async (
  sessionId: string,
  createAccountIfNull?: boolean
): Promise<null | {
  user: UserAccountSelect;
  session: SessionSelect;
}> => {
  const databaseSession = await db.query.session.findFirst({
    where: eq(session.id, sessionId),
  });
  if (!databaseSession) return null;

  const databaseUser = await db.query.user.findFirst({
    where: eq(user.id, databaseSession.userId),
  });

  if (!databaseUser) return null;

  const parentAcc = await db.query.parentAccount.findFirst({
    where: eq(parentAccount.id, databaseUser.id),
  });

  if (!parentAcc && createAccountIfNull) {
    await db
      .insert(parentAccount)
      .values({ id: databaseUser.id })
      .execute();
    return getAccountFromIdHeader(sessionId, createAccountIfNull);
  }

  return {
    session: databaseSession,
    user: databaseUser,
  };
};
