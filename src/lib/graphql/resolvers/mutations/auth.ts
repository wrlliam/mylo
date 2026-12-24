import { GraphQLError } from "graphql";
import { builder } from "../../builder";
import { db } from "@/lib/db";
import { child, childSession, parentAccount, session } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createChildSession, CHILD_SESSION_COOKIE } from "@/lib/auth/child";
import { checkPin } from "@/lib/auth/pin";
import { ChildType } from "../../types/child";

type CookieStore = {
  token?: string;
  expires?: Date;
  clear?: boolean;
};

builder.mutationFields((t) => ({
  childLogin: t.field({
    type: ChildType,
    args: {
      childId: t.arg.string({ required: true }),
      pin: t.arg.string(),
    },
    resolve: async (_root, args, ctx) => {
      const childRecord = await db.query.child.findFirst({
        where: eq(child.id, args.childId),
      });
      if (!childRecord || !childRecord.isActive) {
        throw new GraphQLError("Child not found");
      }

      if (childRecord.pinEnabled) {
        if (!args.pin) throw new GraphQLError("PIN required");
        if (!childRecord.pin) throw new GraphQLError("PIN not configured");
        const valid = await checkPin(childRecord.id, args.pin, childRecord.pin);
        if (!valid) throw new GraphQLError("Invalid PIN");
      }

      const token = await createChildSession(childRecord.id);
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

      // Store token in cookie store for the route handler to set
      const cookieStore = (ctx as { _cookieStore?: CookieStore })._cookieStore;
      if (cookieStore) {
        cookieStore.token = token;
        cookieStore.expires = expires;
      }

      return childRecord;
    },
  }),

  childLogout: t.boolean({
    resolve: async (_root, _args, ctx) => {
      if (!ctx.child) throw new GraphQLError("Not authenticated as child");
      const cookieHeader = ctx.req.headers.get("cookie");
      if (cookieHeader) {
        const match = cookieHeader
          .split(";")
          .find((c) => c.trim().startsWith(CHILD_SESSION_COOKIE + "="));
        if (match) {
          const token = decodeURIComponent(match.trim().slice(CHILD_SESSION_COOKIE.length + 1));
          await db.delete(childSession).where(eq(childSession.token, token));
        }
      }
      const cookieStore = (ctx as { _cookieStore?: CookieStore })._cookieStore;
      if (cookieStore) {
        cookieStore.clear = true;
      }
      return true;
    },
  }),

  /** A kids' page opened on this device, so shut the parent area until the PIN opens it. */
  lockParentArea: t.boolean({
    resolve: async (_root, _args, ctx) => {
      if (!ctx.parent || !ctx.session) return false;
      const account = await db.query.parentAccount.findFirst({
        where: eq(parentAccount.id, ctx.parent.user.id),
      });
      // Without a PIN nothing could open it again.
      if (!account?.pin || !account.pinEnabled) return false;
      await db.update(session).set({ locked: true }).where(eq(session.id, ctx.session.session.id));
      return true;
    },
  }),

  verifyParentPin: t.boolean({
    args: { pin: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.session) throw new GraphQLError("Not authenticated");
      const account = await db.query.parentAccount.findFirst({
        where: eq(parentAccount.id, ctx.session.user.id),
      });
      if (!account || !account.pin || !account.pinEnabled) return false;
      if (!(await checkPin(account.id, args.pin, account.pin))) return false;
      await db.update(session).set({ locked: false }).where(eq(session.id, ctx.session.session.id));
      return true;
    },
  }),
}));
