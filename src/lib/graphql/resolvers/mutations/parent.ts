import { GraphQLError } from "graphql";
import { builder } from "../../builder";
import { env } from "@/env";
import { db } from "@/lib/db";
import {
  child,
  childSession,
  chore,
  choreAssignment,
  choreCompletion,
  reward,
  rewardRedemption,
  pointTransaction,
  parentAccount,
} from "@/lib/db/schema";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { checkPin, hashPin } from "@/lib/auth/pin";
import { PARTS, isoDay } from "@/lib/chores";
import { giveTurn } from "@/lib/db/child-chores";
import { postIdea } from "@/lib/ideas";
import { deletePhoto } from "@/lib/photos";
import { ChildType } from "../../types/child";
import { ChoreType, ChoreCompletionType } from "../../types/chore";
import { RewardType, RewardRedemptionType } from "../../types/reward";
import { screenSchema } from "@/lib/screen-schema";
import { STARTERS } from "@/lib/starters";

// ─── Child Mutations ──────────────────────────────────────────────────────────

const CreateChildInput = builder.inputType("CreateChildInput", {
  fields: (t) => ({
    name: t.string({ required: true }),
    age: t.int(),
    iconSeed: t.string(),
    iconStyle: t.string(),
    pinEnabled: t.boolean(),
    pin: t.string(),
  }),
});

const UpdateChildInput = builder.inputType("UpdateChildInput", {
  fields: (t) => ({
    name: t.string(),
    age: t.int(),
    iconSeed: t.string(),
    iconStyle: t.string(),
    pinEnabled: t.boolean(),
    pin: t.string(),
  }),
});

// ─── Chore Mutations ──────────────────────────────────────────────────────────

const CreateChoreInput = builder.inputType("CreateChoreInput", {
  fields: (t) => ({
    title: t.string({ required: true }),
    description: t.string(),
    icon: t.string(),
    pointValue: t.int(),
    requiresPhoto: t.boolean(),
    autoComplete: t.boolean(),
    assignmentType: t.string(),
    minAge: t.int(),
    maxAge: t.int(),
    recurringType: t.string(),
    recurringDayOfWeek: t.int(),
    recurringDayOfMonth: t.int(),
    days: t.intList(),
    rotation: t.string(),
    turnChildId: t.string(),
    partOfDay: t.string(),
    timerMinutes: t.int(),
    assignedChildIds: t.stringList(),
  }),
});

const UpdateChoreInput = builder.inputType("UpdateChoreInput", {
  fields: (t) => ({
    title: t.string(),
    description: t.string(),
    icon: t.string(),
    pointValue: t.int(),
    requiresPhoto: t.boolean(),
    autoComplete: t.boolean(),
    assignmentType: t.string(),
    minAge: t.int(),
    maxAge: t.int(),
    recurringType: t.string(),
    recurringDayOfWeek: t.int(),
    recurringDayOfMonth: t.int(),
    days: t.intList(),
    rotation: t.string(),
    turnChildId: t.string(),
    partOfDay: t.string(),
    timerMinutes: t.int(),
    assignedChildIds: t.stringList(),
    isActive: t.boolean(),
  }),
});

const MAX_TIMER_MINUTES = 180;

/** When a chore is on and whose it is. What is left out stays as it is; an empty list, "" or 0 clears it. */
function schedule(input: {
  days?: number[] | null;
  rotation?: string | null;
  partOfDay?: string | null;
  timerMinutes?: number | null;
}): Partial<typeof chore.$inferInsert> {
  const updates: Partial<typeof chore.$inferInsert> = {};
  if (input.days) {
    const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => input.days!.includes(d));
    updates.days = days.length > 0 && days.length < 7 ? days : null;
  }
  if (typeof input.rotation === "string") {
    updates.rotation = ["day", "week", "month"].includes(input.rotation) ? input.rotation : null;
  }
  if (typeof input.partOfDay === "string") updates.partOfDay = PARTS.find((p) => p.id === input.partOfDay)?.id ?? null;
  if (typeof input.timerMinutes === "number") {
    updates.timerMinutes = input.timerMinutes > 0 ? Math.min(input.timerMinutes, MAX_TIMER_MINUTES) : null;
  }
  return updates;
}

// ─── Reward Mutations ─────────────────────────────────────────────────────────

const CreateRewardInput = builder.inputType("CreateRewardInput", {
  fields: (t) => ({
    title: t.string({ required: true }),
    description: t.string(),
    pointCost: t.int({ required: true }),
    icon: t.string(),
    redemptionLimitType: t.string(),
    redemptionLimitCount: t.int(),
  }),
});

const UpdateRewardInput = builder.inputType("UpdateRewardInput", {
  fields: (t) => ({
    title: t.string(),
    description: t.string(),
    pointCost: t.int(),
    icon: t.string(),
    isActive: t.boolean(),
    redemptionLimitType: t.string(),
    redemptionLimitCount: t.int(),
  }),
});

/** Gives a chore to these children and nobody else. Ids of children in other families are left out. */
async function assign(familyId: string, choreId: string, childIds: string[]) {
  const kids = await db.query.child.findMany({ where: and(inArray(child.id, childIds), eq(child.parentId, familyId)) });
  await db.transaction(async (tx) => {
    await tx.delete(choreAssignment).where(eq(choreAssignment.choreId, choreId));
    if (kids.length) await tx.insert(choreAssignment).values(kids.map((k) => ({ choreId, childId: k.id })));
  });
}

// Signing in again proves who you are, so for this long it stands in for a forgotten PIN.
const FRESH_SIGN_IN_MS = 10 * 60 * 1000;

// ─── Mutations ────────────────────────────────────────────────────────────────

builder.mutationFields((t) => ({
  // Child CRUD
  createChild: t.field({
    type: ChildType,
    args: { input: t.arg({ type: CreateChildInput, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { name, age, iconSeed, iconStyle, pinEnabled, pin } = args.input;
      let hashedPin: string | null = null;
      if (pinEnabled && pin) {
        hashedPin = await hashPin(pin);
      }
      const [newChild] = await db
        .insert(child)
        .values({
          parentId: ctx.parent.familyId,
          name,
          age: age ?? null,
          iconSeed: iconSeed ?? crypto.randomUUID().slice(0, 8),
          iconStyle: iconStyle ?? "bottts-neutral",
          pinEnabled: pinEnabled ?? false,
          pin: hashedPin,
        })
        .returning();
      return newChild;
    },
  }),

  updateChild: t.field({
    type: ChildType,
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: UpdateChildInput, required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { name, age, iconSeed, iconStyle, pinEnabled, pin } = args.input;
      const updates: Partial<typeof child.$inferInsert> = {};
      if (name !== null && name !== undefined) updates.name = name;
      if (age !== null && age !== undefined) updates.age = age;
      if (iconSeed !== null && iconSeed !== undefined) updates.iconSeed = iconSeed;
      if (iconStyle !== null && iconStyle !== undefined) updates.iconStyle = iconStyle;
      if (pinEnabled !== null && pinEnabled !== undefined) updates.pinEnabled = pinEnabled;
      if (pin !== null && pin !== undefined) updates.pin = await hashPin(pin);

      const mine = and(eq(child.id, args.id), eq(child.parentId, ctx.parent.familyId));
      const before = await db.query.child.findFirst({ where: mine });
      const [updated] = await db.update(child).set(updates).where(mine).returning();
      if (!before || !updated) throw new GraphQLError("Child not found");
      // Whoever got in without this PIN has to type it now.
      if (updates.pin || (updated.pinEnabled && !before.pinEnabled)) {
        await db.delete(childSession).where(eq(childSession.childId, updated.id));
      }
      return updated;
    },
  }),

  /** `screen` is a JSON string, or null to go back to following the child's age. */
  updateChildScreen: t.field({
    type: ChildType,
    args: { id: t.arg.string({ required: true }), screen: t.arg.string() },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      let screen = null;
      if (args.screen) {
        const parsed = screenSchema.safeParse(JSON.parse(args.screen));
        if (!parsed.success) throw new GraphQLError(parsed.error.issues[0].message);
        screen = parsed.data;
      }
      const [updated] = await db
        .update(child)
        .set({ screen, look: null }) // the parent just saw and saved the look as it is, so it wins until the child changes it
        .where(and(eq(child.id, args.id), eq(child.parentId, ctx.parent.familyId)))
        .returning();
      if (!updated) throw new GraphQLError("Child not found");
      return updated;
    },
  }),

  /** Holiday mode. `until` is the day chores come back, like "2026-12-24". Without it they are back now. */
  pauseChores: t.boolean({
    args: { childIds: t.arg.stringList({ required: true }), until: t.arg.string() },
    resolve: async (_root, { childIds, until }, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      if (until && (!/^\d{4}-\d\d-\d\d$/.test(until) || isNaN(Date.parse(until)) || until <= isoDay())) {
        throw new GraphQLError("Pick a day after today");
      }
      await db
        .update(child)
        .set({ pausedUntil: until ?? null })
        .where(and(inArray(child.id, childIds), eq(child.parentId, ctx.parent.familyId)));
      return true;
    },
  }),

  deleteChild: t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      await db
        .update(child)
        .set({ isActive: false })
        .where(and(eq(child.id, args.id), eq(child.parentId, ctx.parent.familyId)));
      return true;
    },
  }),

  // Chore CRUD
  createChore: t.field({
    type: ChoreType,
    args: { input: t.arg({ type: CreateChoreInput, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { assignedChildIds, assignmentType, recurringType, ...rest } = args.input;
      const [newChore] = await db
        .insert(chore)
        .values({
          parentId: ctx.parent.familyId,
          title: rest.title,
          description: rest.description ?? null,
          icon: rest.icon ?? null,
          pointValue: rest.pointValue ?? 10,
          requiresPhoto: rest.requiresPhoto ?? false,
          autoComplete: rest.autoComplete ?? false,
          assignmentType: (assignmentType as "all" | "specific" | "age_range") ?? "all",
          minAge: rest.minAge ?? null,
          maxAge: rest.maxAge ?? null,
          recurringType: (recurringType as "none" | "daily" | "weekly" | "monthly") ?? "none",
          recurringDayOfWeek: rest.recurringDayOfWeek ?? null,
          recurringDayOfMonth: rest.recurringDayOfMonth ?? null,
          ...schedule(rest),
        })
        .returning();

      if (assignedChildIds) await assign(ctx.parent.familyId, newChore.id, assignedChildIds);
      if (rest.turnChildId) await giveTurn(ctx.parent.familyId, newChore.id, rest.turnChildId);
      return newChore;
    },
  }),

  updateChore: t.field({
    type: ChoreType,
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: UpdateChoreInput, required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const { assignedChildIds, assignmentType, recurringType, isActive, ...rest } = args.input;
      const updates = schedule(rest);
      if (rest.title !== null && rest.title !== undefined) updates.title = rest.title;
      if (rest.description !== null && rest.description !== undefined) updates.description = rest.description;
      if (rest.icon !== null && rest.icon !== undefined) updates.icon = rest.icon;
      if (rest.pointValue !== null && rest.pointValue !== undefined) updates.pointValue = rest.pointValue;
      if (rest.requiresPhoto !== null && rest.requiresPhoto !== undefined) updates.requiresPhoto = rest.requiresPhoto;
      if (rest.autoComplete !== null && rest.autoComplete !== undefined) updates.autoComplete = rest.autoComplete;
      if (assignmentType) updates.assignmentType = assignmentType as "all" | "specific" | "age_range";
      if (rest.minAge !== null && rest.minAge !== undefined) updates.minAge = rest.minAge;
      if (rest.maxAge !== null && rest.maxAge !== undefined) updates.maxAge = rest.maxAge;
      if (recurringType) updates.recurringType = recurringType as "none" | "daily" | "weekly" | "monthly";
      if (rest.recurringDayOfWeek !== null && rest.recurringDayOfWeek !== undefined) updates.recurringDayOfWeek = rest.recurringDayOfWeek;
      if (rest.recurringDayOfMonth !== null && rest.recurringDayOfMonth !== undefined) updates.recurringDayOfMonth = rest.recurringDayOfMonth;
      if (isActive !== null && isActive !== undefined) updates.isActive = isActive;

      const [updated] = await db
        .update(chore)
        .set(updates)
        .where(and(eq(chore.id, args.id), eq(chore.parentId, ctx.parent.familyId)))
        .returning();
      if (!updated) throw new GraphQLError("Chore not found");

      if (assignedChildIds) await assign(ctx.parent.familyId, args.id, assignedChildIds);
      if (rest.turnChildId) await giveTurn(ctx.parent.familyId, args.id, rest.turnChildId);
      return updated;
    },
  }),

  /** Adds the ticked chores and rewards from lib/starters.ts. The chores are for `childIds`, or everyone if there are no children yet. */
  addStarters: t.boolean({
    args: { ids: t.arg.stringList({ required: true }), childIds: t.arg.stringList({ required: true }) },
    resolve: async (_root, { ids, childIds }, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const parentId = ctx.parent.familyId;
      const lists = Object.values(STARTERS);
      const chores = lists.flatMap((l) => l.chores).filter((c) => ids.includes(c.id));
      const rewards = lists.flatMap((l) => l.rewards).filter((r) => ids.includes(r.id));
      const family = await db.query.child.findMany({ where: and(eq(child.parentId, parentId), eq(child.isActive, true)) });
      const kids = family.filter((c) => childIds.includes(c.id));
      if (chores.length && family.length && !kids.length) throw new GraphQLError("Pick who the chores are for");

      const now = Date.now();
      await db.transaction(async (tx) => {
        if (chores.length) {
          const added = await tx
            .insert(chore)
            .values(
              chores.map((c, i) => ({
                parentId,
                title: c.title,
                description: c.description,
                icon: c.icon,
                pointValue: c.points,
                recurringType: c.often ?? ("daily" as const),
                partOfDay: c.partOfDay,
                timerMinutes: c.timerMinutes,
                assignmentType: kids.length ? ("specific" as const) : ("all" as const),
                createdAt: new Date(now + i), // lists are in this order
              }))
            )
            .returning({ id: chore.id });
          if (kids.length) {
            await tx.insert(choreAssignment).values(added.flatMap((c) => kids.map((k) => ({ choreId: c.id, childId: k.id }))));
          }
        }
        if (rewards.length) {
          await tx.insert(reward).values(
            rewards.map((r) => ({ parentId, title: r.title, description: r.description, icon: r.icon, pointCost: r.cost }))
          );
        }
      });
      return true;
    },
  }),

  toggleChoreHidden: t.field({
    type: ChoreType,
    args: {
      id: t.arg.string({ required: true }),
      hidden: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const [updated] = await db
        .update(chore)
        .set({ isHidden: args.hidden })
        .where(and(eq(chore.id, args.id), eq(chore.parentId, ctx.parent.familyId)))
        .returning();
      if (!updated) throw new GraphQLError("Chore not found");
      return updated;
    },
  }),

  clearAllChores: t.boolean({
    resolve: async (_root, _args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      await db
        .update(chore)
        .set({ isActive: false })
        .where(eq(chore.parentId, ctx.parent.familyId));
      return true;
    },
  }),

  clearChildChores: t.boolean({
    args: { childId: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const childRecord = await db.query.child.findFirst({
        where: and(eq(child.id, args.childId), eq(child.parentId, ctx.parent.familyId)),
      });
      if (!childRecord) throw new GraphQLError("Child not found");
      await db.delete(choreAssignment).where(eq(choreAssignment.childId, args.childId));
      return true;
    },
  }),

  reviewChoreCompletion: t.field({
    type: ChoreCompletionType,
    args: {
      id: t.arg.string({ required: true }),
      approved: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const completion = await db.query.choreCompletion.findFirst({
        where: eq(choreCompletion.id, args.id),
      });
      if (!completion) throw new GraphQLError("Completion not found");

      const choreRecord = await db.query.chore.findFirst({
        where: eq(chore.id, completion.choreId),
      });
      if (!choreRecord || choreRecord.parentId !== ctx.parent.familyId) {
        throw new GraphQLError("Not authorized");
      }

      const status = args.approved ? "approved" : "rejected";
      const pointsAwarded = args.approved ? choreRecord.pointValue : 0;

      const reviewed = await db.transaction(async (tx) => {
        // Matching on "submitted" means a double click cannot award the points twice.
        const [updated] = await tx
          .update(choreCompletion)
          .set({ status, pointsAwarded, reviewedAt: new Date(), photoUrl: null })
          .where(and(eq(choreCompletion.id, args.id), eq(choreCompletion.status, "submitted")))
          .returning();
        if (!updated) throw new GraphQLError("Already reviewed");

        if (args.approved) {
          await tx.insert(pointTransaction).values({
            childId: completion.childId,
            amount: choreRecord.pointValue,
            reason: choreRecord.title,
            referenceId: completion.id,
            referenceType: "chore",
          });
          await tx
            .update(child)
            .set({ pointBalance: sql`${child.pointBalance} + ${choreRecord.pointValue}` })
            .where(eq(child.id, completion.childId));
        }
        return updated;
      });
      // It did its job. After the transaction, so a failed review keeps its photo.
      if (completion.photoUrl) await deletePhoto(ctx.parent.familyId, completion.photoUrl);
      return reviewed;
    },
  }),

  // Reward CRUD
  createReward: t.field({
    type: RewardType,
    args: { input: t.arg({ type: CreateRewardInput, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const [newReward] = await db
        .insert(reward)
        .values({
          parentId: ctx.parent.familyId,
          title: args.input.title,
          description: args.input.description ?? null,
          pointCost: args.input.pointCost,
          icon: args.input.icon ?? null,
          redemptionLimitType: args.input.redemptionLimitType ?? null,
          redemptionLimitCount: args.input.redemptionLimitCount ?? null,
        })
        .returning();
      return newReward;
    },
  }),

  updateReward: t.field({
    type: RewardType,
    args: {
      id: t.arg.string({ required: true }),
      input: t.arg({ type: UpdateRewardInput, required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const updates: Partial<typeof reward.$inferInsert> = {};
      if (args.input.title) updates.title = args.input.title;
      if (args.input.description !== null && args.input.description !== undefined) updates.description = args.input.description;
      if (args.input.pointCost !== null && args.input.pointCost !== undefined) updates.pointCost = args.input.pointCost;
      if (args.input.icon !== null && args.input.icon !== undefined) updates.icon = args.input.icon;
      if (args.input.isActive !== null && args.input.isActive !== undefined) updates.isActive = args.input.isActive;
      if (args.input.redemptionLimitType !== null && args.input.redemptionLimitType !== undefined) {
        updates.redemptionLimitType = args.input.redemptionLimitType === "" ? null : args.input.redemptionLimitType;
      }
      if (args.input.redemptionLimitCount !== null && args.input.redemptionLimitCount !== undefined) {
        updates.redemptionLimitCount = args.input.redemptionLimitCount;
      }
      const [updated] = await db
        .update(reward)
        .set(updates)
        .where(and(eq(reward.id, args.id), eq(reward.parentId, ctx.parent.familyId)))
        .returning();
      if (!updated) throw new GraphQLError("Reward not found");
      return updated;
    },
  }),

  deleteReward: t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      await db
        .update(reward)
        .set({ isActive: false })
        .where(and(eq(reward.id, args.id), eq(reward.parentId, ctx.parent.familyId)));
      return true;
    },
  }),

  reviewRewardRedemption: t.field({
    type: RewardRedemptionType,
    args: {
      id: t.arg.string({ required: true }),
      approved: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const redemption = await db.query.rewardRedemption.findFirst({
        where: eq(rewardRedemption.id, args.id),
      });
      if (!redemption) throw new GraphQLError("Redemption not found");

      const rewardRecord = await db.query.reward.findFirst({
        where: eq(reward.id, redemption.rewardId),
      });
      if (!rewardRecord || rewardRecord.parentId !== ctx.parent.familyId) {
        throw new GraphQLError("Not authorized");
      }

      const status = args.approved ? "approved" : "rejected";
      return db.transaction(async (tx) => {
        const [updated] = await tx
          .update(rewardRedemption)
          .set({ status, reviewedAt: new Date() })
          .where(and(eq(rewardRedemption.id, args.id), eq(rewardRedemption.status, "pending")))
          .returning();
        if (!updated) throw new GraphQLError("Already reviewed");

        if (args.approved) {
          const [paid] = await tx
            .update(child)
            .set({
              pointBalance: sql`${child.pointBalance} - ${redemption.pointsSpent}`,
              goalRewardId: sql`nullif(${child.goalRewardId}, ${redemption.rewardId})`, // they have it now, so no longer saving for it
            })
            .where(and(eq(child.id, redemption.childId), gte(child.pointBalance, redemption.pointsSpent)))
            .returning({ id: child.id });
          if (!paid) throw new GraphQLError("They no longer have enough points for this");
          await tx.insert(pointTransaction).values({
            childId: redemption.childId,
            amount: -redemption.pointsSpent,
            reason: rewardRecord.title,
            referenceId: redemption.id,
            referenceType: "reward",
          });
        }
        return updated;
      });
    },
  }),

  adjustPoints: t.boolean({
    args: {
      childId: t.arg.string({ required: true }),
      amount: t.arg.int({ required: true }),
      reason: t.arg.string({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      const childRecord = await db.query.child.findFirst({
        where: and(eq(child.id, args.childId), eq(child.parentId, ctx.parent.familyId)),
      });
      if (!childRecord) throw new GraphQLError("Child not found");
      await db.transaction(async (tx) => {
        await tx.insert(pointTransaction).values({
          childId: args.childId,
          amount: args.amount,
          reason: args.reason,
          referenceType: "manual",
        });
        await tx
          .update(child)
          .set({ pointBalance: sql`${child.pointBalance} + ${args.amount}` })
          .where(eq(child.id, args.childId));
      });
      return true;
    },
  }),

  updateParentPin: t.boolean({
    args: {
      currentPin: t.arg.string(),
      newPin: t.arg.string({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent || !ctx.session) throw new GraphQLError("Not authenticated");
      const account = await db.query.parentAccount.findFirst({
        where: eq(parentAccount.id, ctx.parent.user.id),
      });

      const freshSignIn = Date.now() - ctx.session.session.createdAt.getTime() < FRESH_SIGN_IN_MS;
      if (account?.pin && account.pinEnabled && (args.currentPin || !freshSignIn)) {
        if (!args.currentPin) throw new GraphQLError("Type your current PIN. Forgot it? Sign out, sign in and try again");
        const valid = await checkPin(account.id, args.currentPin, account.pin);
        if (!valid) throw new GraphQLError("Invalid current PIN");
      }

      const hashed = await hashPin(args.newPin);
      await db
        .insert(parentAccount)
        .values({ id: ctx.parent.user.id, pin: hashed, pinEnabled: true })
        .onConflictDoUpdate({
          target: parentAccount.id,
          set: { pin: hashed, pinEnabled: true },
        });
      return true;
    },
  }),

  sendIdea: t.boolean({
    args: { idea: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new GraphQLError("Not authenticated");
      if (!env.ALPHA_MODE || !env.DISCORD_WEBHOOK_URL) throw new GraphQLError("Ideas are closed right now");
      await postIdea(env.DISCORD_WEBHOOK_URL, ctx.parent.user.id, args.idea);
      return true;
    },
  }),
}));
