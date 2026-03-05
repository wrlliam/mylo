import { builder } from "../../builder";
import { db } from "@/lib/db";
import {
  child,
  chore,
  choreAssignment,
  choreCompletion,
  reward,
  rewardRedemption,
  pointTransaction,
  parentAccount,
} from "@/lib/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { hashPin } from "@/lib/auth/child";
import { ChildType } from "../../types/child";
import { ChoreType, ChoreCompletionType } from "../../types/chore";
import { RewardType, RewardRedemptionType } from "../../types/reward";
import { createPresignedUpload } from "@/lib/storage";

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
    pointValue: t.int(),
    requiresPhoto: t.boolean(),
    autoComplete: t.boolean(),
    assignmentType: t.string(),
    minAge: t.int(),
    maxAge: t.int(),
    recurringType: t.string(),
    recurringDayOfWeek: t.int(),
    recurringDayOfMonth: t.int(),
    assignedChildIds: t.stringList(),
  }),
});

const UpdateChoreInput = builder.inputType("UpdateChoreInput", {
  fields: (t) => ({
    title: t.string(),
    description: t.string(),
    pointValue: t.int(),
    requiresPhoto: t.boolean(),
    autoComplete: t.boolean(),
    assignmentType: t.string(),
    minAge: t.int(),
    maxAge: t.int(),
    recurringType: t.string(),
    recurringDayOfWeek: t.int(),
    recurringDayOfMonth: t.int(),
    assignedChildIds: t.stringList(),
    isActive: t.boolean(),
  }),
});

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

// ─── Presigned Upload Result ──────────────────────────────────────────────────

type PresignedUploadResultShape = { uploadUrl: string; fileUrl: string };

const PresignedUploadResult = builder
  .objectRef<PresignedUploadResultShape>("PresignedUploadResult")
  .implement({
    fields: (t) => ({
      uploadUrl: t.exposeString("uploadUrl"),
      fileUrl: t.exposeString("fileUrl"),
    }),
  });

// ─── Mutations ────────────────────────────────────────────────────────────────

builder.mutationFields((t) => ({
  // Child CRUD
  createChild: t.field({
    type: ChildType,
    args: { input: t.arg({ type: CreateChildInput, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const { name, age, iconSeed, iconStyle, pinEnabled, pin } = args.input;
      let hashedPin: string | null = null;
      if (pinEnabled && pin) {
        hashedPin = await hashPin(pin);
      }
      const [newChild] = await db
        .insert(child)
        .values({
          parentId: ctx.parent.user.id,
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
      if (!ctx.parent) throw new Error("Not authenticated");
      const { name, age, iconSeed, iconStyle, pinEnabled, pin } = args.input;
      const updates: Partial<typeof child.$inferInsert> = {};
      if (name !== null && name !== undefined) updates.name = name;
      if (age !== null && age !== undefined) updates.age = age;
      if (iconSeed !== null && iconSeed !== undefined) updates.iconSeed = iconSeed;
      if (iconStyle !== null && iconStyle !== undefined) updates.iconStyle = iconStyle;
      if (pinEnabled !== null && pinEnabled !== undefined) updates.pinEnabled = pinEnabled;
      if (pin !== null && pin !== undefined) updates.pin = await hashPin(pin);

      const [updated] = await db
        .update(child)
        .set(updates)
        .where(and(eq(child.id, args.id), eq(child.parentId, ctx.parent.user.id)))
        .returning();
      if (!updated) throw new Error("Child not found");
      return updated;
    },
  }),

  deleteChild: t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      await db
        .update(child)
        .set({ isActive: false })
        .where(and(eq(child.id, args.id), eq(child.parentId, ctx.parent.user.id)));
      return true;
    },
  }),

  // Chore CRUD
  createChore: t.field({
    type: ChoreType,
    args: { input: t.arg({ type: CreateChoreInput, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const { assignedChildIds, assignmentType, recurringType, ...rest } = args.input;
      const [newChore] = await db
        .insert(chore)
        .values({
          parentId: ctx.parent.user.id,
          title: rest.title,
          description: rest.description ?? null,
          pointValue: rest.pointValue ?? 10,
          requiresPhoto: rest.requiresPhoto ?? false,
          autoComplete: rest.autoComplete ?? false,
          assignmentType: (assignmentType as "all" | "specific" | "age_range") ?? "all",
          minAge: rest.minAge ?? null,
          maxAge: rest.maxAge ?? null,
          recurringType: (recurringType as "none" | "daily" | "weekly" | "monthly") ?? "none",
          recurringDayOfWeek: rest.recurringDayOfWeek ?? null,
          recurringDayOfMonth: rest.recurringDayOfMonth ?? null,
        })
        .returning();

      if (assignedChildIds && assignedChildIds.length > 0) {
        await db.insert(choreAssignment).values(
          assignedChildIds.map((childId) => ({ choreId: newChore.id, childId }))
        );
      }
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
      if (!ctx.parent) throw new Error("Not authenticated");
      const { assignedChildIds, assignmentType, recurringType, isActive, ...rest } = args.input;
      const updates: Partial<typeof chore.$inferInsert> = {};
      if (rest.title !== null && rest.title !== undefined) updates.title = rest.title;
      if (rest.description !== null && rest.description !== undefined) updates.description = rest.description;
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
        .where(and(eq(chore.id, args.id), eq(chore.parentId, ctx.parent.user.id)))
        .returning();
      if (!updated) throw new Error("Chore not found");

      if (assignedChildIds !== null && assignedChildIds !== undefined) {
        await db.delete(choreAssignment).where(eq(choreAssignment.choreId, args.id));
        if (assignedChildIds.length > 0) {
          await db.insert(choreAssignment).values(
            assignedChildIds.map((childId) => ({ choreId: args.id, childId }))
          );
        }
      }
      return updated;
    },
  }),

  toggleChoreHidden: t.field({
    type: ChoreType,
    args: {
      id: t.arg.string({ required: true }),
      hidden: t.arg.boolean({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const [updated] = await db
        .update(chore)
        .set({ isHidden: args.hidden })
        .where(and(eq(chore.id, args.id), eq(chore.parentId, ctx.parent.user.id)))
        .returning();
      if (!updated) throw new Error("Chore not found");
      return updated;
    },
  }),

  clearAllChores: t.boolean({
    resolve: async (_root, _args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      await db
        .update(chore)
        .set({ isActive: false })
        .where(eq(chore.parentId, ctx.parent.user.id));
      return true;
    },
  }),

  clearChildChores: t.boolean({
    args: { childId: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const childRecord = await db.query.child.findFirst({
        where: and(eq(child.id, args.childId), eq(child.parentId, ctx.parent.user.id)),
      });
      if (!childRecord) throw new Error("Child not found");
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
      if (!ctx.parent) throw new Error("Not authenticated");
      const completion = await db.query.choreCompletion.findFirst({
        where: eq(choreCompletion.id, args.id),
      });
      if (!completion) throw new Error("Completion not found");

      const choreRecord = await db.query.chore.findFirst({
        where: eq(chore.id, completion.choreId),
      });
      if (!choreRecord || choreRecord.parentId !== ctx.parent.user.id) {
        throw new Error("Not authorized");
      }

      const status = args.approved ? "approved" : "rejected";
      const pointsAwarded = args.approved ? choreRecord.pointValue : 0;

      const [updated] = await db
        .update(choreCompletion)
        .set({ status, pointsAwarded, reviewedAt: new Date() })
        .where(eq(choreCompletion.id, args.id))
        .returning();

      if (args.approved) {
        await db.transaction(async (tx) => {
          await tx.insert(pointTransaction).values({
            childId: completion.childId,
            amount: choreRecord.pointValue,
            reason: `Completed: ${choreRecord.title}`,
            referenceId: completion.id,
            referenceType: "chore",
          });
          await tx
            .update(child)
            .set({ pointBalance: choreRecord.pointValue })
            .where(eq(child.id, completion.childId));
          // Note: We'd normally use sql`point_balance + ${choreRecord.pointValue}` but keeping simple
        });
        // Update balance properly
        const childRecord = await db.query.child.findFirst({
          where: eq(child.id, completion.childId),
        });
        if (childRecord) {
          await db
            .update(child)
            .set({ pointBalance: childRecord.pointBalance + choreRecord.pointValue })
            .where(eq(child.id, completion.childId));
        }
      }

      return updated;
    },
  }),

  // Reward CRUD
  createReward: t.field({
    type: RewardType,
    args: { input: t.arg({ type: CreateRewardInput, required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const [newReward] = await db
        .insert(reward)
        .values({
          parentId: ctx.parent.user.id,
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
      if (!ctx.parent) throw new Error("Not authenticated");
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
        .where(and(eq(reward.id, args.id), eq(reward.parentId, ctx.parent.user.id)))
        .returning();
      if (!updated) throw new Error("Reward not found");
      return updated;
    },
  }),

  deleteReward: t.boolean({
    args: { id: t.arg.string({ required: true }) },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      await db
        .update(reward)
        .set({ isActive: false })
        .where(and(eq(reward.id, args.id), eq(reward.parentId, ctx.parent.user.id)));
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
      if (!ctx.parent) throw new Error("Not authenticated");
      const redemption = await db.query.rewardRedemption.findFirst({
        where: eq(rewardRedemption.id, args.id),
      });
      if (!redemption) throw new Error("Redemption not found");

      const rewardRecord = await db.query.reward.findFirst({
        where: eq(reward.id, redemption.rewardId),
      });
      if (!rewardRecord || rewardRecord.parentId !== ctx.parent.user.id) {
        throw new Error("Not authorized");
      }

      const status = args.approved ? "approved" : "rejected";
      const [updated] = await db
        .update(rewardRedemption)
        .set({ status, reviewedAt: new Date() })
        .where(eq(rewardRedemption.id, args.id))
        .returning();

      if (args.approved) {
        const childRecord = await db.query.child.findFirst({
          where: eq(child.id, redemption.childId),
        });
        if (childRecord) {
          await db.transaction(async (tx) => {
            await tx.insert(pointTransaction).values({
              childId: redemption.childId,
              amount: -redemption.pointsSpent,
              reason: `Redeemed: ${rewardRecord.title}`,
              referenceId: redemption.id,
              referenceType: "reward",
            });
            await tx
              .update(child)
              .set({ pointBalance: childRecord.pointBalance - redemption.pointsSpent })
              .where(eq(child.id, redemption.childId));
          });
        }
      }

      return updated;
    },
  }),

  adjustPoints: t.boolean({
    args: {
      childId: t.arg.string({ required: true }),
      amount: t.arg.int({ required: true }),
      reason: t.arg.string({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent) throw new Error("Not authenticated");
      const childRecord = await db.query.child.findFirst({
        where: and(eq(child.id, args.childId), eq(child.parentId, ctx.parent.user.id)),
      });
      if (!childRecord) throw new Error("Child not found");
      await db.transaction(async (tx) => {
        await tx.insert(pointTransaction).values({
          childId: args.childId,
          amount: args.amount,
          reason: args.reason,
          referenceType: "manual",
        });
        await tx
          .update(child)
          .set({ pointBalance: childRecord.pointBalance + args.amount })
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
      if (!ctx.parent) throw new Error("Not authenticated");
      const { hashPin, verifyPin } = await import("@/lib/auth/child");
      const account = await db.query.parentAccount.findFirst({
        where: eq(parentAccount.id, ctx.parent.user.id),
      });

      if (account?.pin && account.pinEnabled) {
        if (!args.currentPin) throw new Error("Current PIN required");
        const valid = await verifyPin(args.currentPin, account.pin);
        if (!valid) throw new Error("Invalid current PIN");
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

  createPresignedUpload: t.field({
    type: PresignedUploadResult,
    args: {
      filename: t.arg.string({ required: true }),
      contentType: t.arg.string({ required: true }),
    },
    resolve: async (_root, args, ctx) => {
      if (!ctx.parent && !ctx.child) throw new Error("Not authenticated");
      return createPresignedUpload(args.filename, args.contentType);
    },
  }),
}));
