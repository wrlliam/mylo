import { builder } from "../../builder";
import { db } from "@/lib/db";
import { child, childSession, parentAccount } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createChildSession, verifyPin, CHILD_SESSION_COOKIE } from "@/lib/auth/child";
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
        throw new Error("Child not found");
      }

      if (childRecord.pinEnabled) {
        if (!args.pin) throw new Error("PIN required");
        if (!childRecord.pin) throw new Error("PIN not configured");
        const valid = await verifyPin(args.pin, childRecord.pin);
        if (!valid) throw new Error("Invalid PIN");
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
      if (!ctx.child) throw new Error("Not authenticated as child");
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

  verifyParentPin: t.boolean({
    args: { pin: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const account = await db.query.parentAccount.findFirst({
        where: eq(parentAccount.id, ctx.parent.user.id),
      });
      if (!account || !account.pin || !account.pinEnabled) return false;
      return verifyPin(args.pin, account.pin);
    },
  }),
}));
