import { NextRequest } from "next/server";
import { auth } from "../auth";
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
import { User } from "better-auth";
import { headers } from "next/headers";
import axios from "axios";

//!TODO BROKEN
// export const getAccountFromRequest = async (
//   request: NextRequest,
//   createAccountIfNull: boolean = false
// ): Promise<null | [User, ParentAccountSelect]> => {

//   const sessionToken = request.cookies.get("better-auth.session_token")?.value;
//   if (!sessionToken) return null;

//   try {

//     return null;
//     if (!data || !data.user || !data.session) return null;

//     const dbRecord = await db
//       .select()
//       .from(parentAccount)
//       .where(eq(parentAccount.id, data.user.id));

//     console.log(dbRecord);
//     if (!dbRecord || !dbRecord[0]) {
//       if (createAccountIfNull) {
//         await db.insert(parentAccount).values({
//           id: data.user.id,
//         }).then((z) => console.log(z));

//         const newDbRecord = await db
//           .select()
//           .from(parentAccount)
//           .where(eq(parentAccount.id, data.user.id));

//         return [data.user, newDbRecord[0]];
//       }

//       return null;
//     }

//     return [data.user, dbRecord[0]];
//   } catch (error) {
//     console.error("Error in getAccountFromRequest:", error);
//     return null;
//   }
// };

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

  if (!parentAcc) {
    if (createAccountIfNull) {
      await db
        .insert(parentAccount)
        .values({
          id: databaseUser.id,
        })
        .execute();
      return getAccountFromIdHeader(sessionId, createAccountIfNull);
    }
  }

  return {
    session: databaseSession,
    user: databaseUser,
  };
};
