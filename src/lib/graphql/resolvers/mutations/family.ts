import { and, eq } from "drizzle-orm";
import { GraphQLError } from "graphql";
import { db } from "@/lib/db";
import { familyMember } from "@/lib/db/schema";
import { acceptInvite, createInvite } from "@/lib/family";
import { builder } from "../../builder";

builder.mutationFields((t) => ({
  /** Returns the code for /join. It cannot be read again later. */
  inviteGrownUp: t.string({
    resolve: async (_root, _args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      if (ctx.parent.familyId !== ctx.parent.user.id) throw new GraphQLError("Only the parent who started this family can invite");
      return createInvite(ctx.parent.familyId);
    },
  }),

  joinFamily: t.boolean({
    args: { code: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      await acceptInvite(ctx.parent.user.id, args.code);
      return true;
    },
  }),

  /** The one who started the family can remove anyone else. Everyone else can only remove themselves. */
  removeGrownUp: t.boolean({
    args: { userId: t.arg.string({ required: true }) },
    resolve: async (_root, { userId }, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { familyId, user } = ctx.parent;
      if (user.id !== familyId && user.id !== userId) throw new GraphQLError("Only the parent who started this family can do that");
      await db.delete(familyMember).where(and(eq(familyMember.userId, userId), eq(familyMember.familyId, familyId)));
      return true;
    },
  }),
}));
