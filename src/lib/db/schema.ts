import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  date,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const assignmentTypeEnum = pgEnum("assignment_type", [
  "all",
  "specific",
  "age_range",
]);

export const recurringTypeEnum = pgEnum("recurring_type", [
  "none",
  "daily",
  "weekly",
  "monthly",
]);

export const completionStatusEnum = pgEnum("completion_status", [
  "pending",
  "submitted",
  "approved",
  "rejected",
]);

export const redemptionStatusEnum = pgEnum("redemption_status", [
  "pending",
  "approved",
  "rejected",
]);

export const transactionRefTypeEnum = pgEnum("transaction_ref_type", [
  "chore",
  "reward",
  "manual",
  "team",
]);

// ─── Parent Account ───────────────────────────────────────────────────────────

export const parentAccount = pgTable("parent_account", {
  id: text("id").primaryKey(), // refers to user id
  pin: text("pin"),
  pinEnabled: boolean("pin_enabled").notNull().default(false),
});

export type ParentAccountInsert = typeof parentAccount.$inferInsert;
export type ParentAccountSelect = typeof parentAccount.$inferSelect;

export const parentAccountRelations = relations(parentAccount, ({ one, many }) => ({
  user: one(user, {
    fields: [parentAccount.id],
    references: [user.id],
  }),
  children: many(child),
  chores: many(chore),
  rewards: many(reward),
}));

// ─── Child ────────────────────────────────────────────────────────────────────

export const child = pgTable("child", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  parentId: text("parent_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  age: integer("age"),
  pin: text("pin"),
  pinEnabled: boolean("pin_enabled").notNull().default(false),
  iconSeed: text("icon_seed").notNull().default("default"),
  iconStyle: text("icon_style").notNull().default("bottts-neutral"),
  pointBalance: integer("point_balance").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  // Parent's custom kid screen. null = follow the child's age (see lib/screen.ts).
  screen: jsonb("screen"),
  // Gives the child a page to change their look, face and what the buddy wears.
  kidLook: boolean("kid_look").notNull().default(false),
  // What the child picked there. Only shown while kidLook is on. null = nothing.
  look: jsonb("look"),
  // What the buddy wears (see lib/buddy.ts). null = the newest thing it earned, "none" = nothing.
  buddyHat: text("buddy_hat"),
  buddyItem: text("buddy_item"),
  // No chores before this day.
  pausedUntil: date("paused_until"),
  // The reward they are saving for. null = the nearest one.
  goalRewardId: text("goal_reward_id").references(() => reward.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ChildInsert = typeof child.$inferInsert;
export type ChildSelect = typeof child.$inferSelect;

export const childRelations = relations(child, ({ one, many }) => ({
  parent: one(user, {
    fields: [child.parentId],
    references: [user.id],
  }),
  sessions: many(childSession),
  choreAssignments: many(choreAssignment),
  choreCompletions: many(choreCompletion),
  rewardRedemptions: many(rewardRedemption),
  pointTransactions: many(pointTransaction),
}));

// ─── Child Session ────────────────────────────────────────────────────────────

export const childSession = pgTable("child_session", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  token: text("token").notNull().unique(),
  childId: text("child_id")
    .notNull()
    .references(() => child.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ChildSessionInsert = typeof childSession.$inferInsert;
export type ChildSessionSelect = typeof childSession.$inferSelect;

export const childSessionRelations = relations(childSession, ({ one }) => ({
  child: one(child, {
    fields: [childSession.childId],
    references: [child.id],
  }),
}));

// ─── Chore ────────────────────────────────────────────────────────────────────

export const chore = pgTable("chore", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  parentId: text("parent_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  icon: text("icon"),
  pointValue: integer("point_value").notNull().default(10),
  requiresPhoto: boolean("requires_photo").notNull().default(false),
  autoComplete: boolean("auto_complete").notNull().default(false),
  assignmentType: assignmentTypeEnum("assignment_type").notNull().default("all"),
  minAge: integer("min_age"),
  maxAge: integer("max_age"),
  isActive: boolean("is_active").notNull().default(true),
  isHidden: boolean("is_hidden").notNull().default(false),
  recurringType: recurringTypeEnum("recurring_type").notNull().default("none"),
  recurringDayOfWeek: integer("recurring_day_of_week"),
  recurringDayOfMonth: integer("recurring_day_of_month"),
  // For daily chores, 0 = Monday. null = every day.
  days: integer("days").array(),
  // "day" | "week" | "month": how long one child has it before the next one does. null = no turns.
  rotation: text("rotation"),
  // Moves the turns along, so the parent decides whose it is now.
  rotationOffset: integer("rotation_offset").notNull().default(0),
  // "morning" | "afternoon" | "evening". null = any time.
  partOfDay: text("part_of_day"),
  timerMinutes: integer("timer_minutes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type ChoreInsert = typeof chore.$inferInsert;
export type ChoreSelect = typeof chore.$inferSelect;

export const choreRelations = relations(chore, ({ one, many }) => ({
  parent: one(user, {
    fields: [chore.parentId],
    references: [user.id],
  }),
  assignments: many(choreAssignment),
  completions: many(choreCompletion),
}));

// ─── Chore Assignment ─────────────────────────────────────────────────────────

export const choreAssignment = pgTable("chore_assignment", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  choreId: text("chore_id")
    .notNull()
    .references(() => chore.id, { onDelete: "cascade" }),
  childId: text("child_id")
    .notNull()
    .references(() => child.id, { onDelete: "cascade" }),
});

export type ChoreAssignmentInsert = typeof choreAssignment.$inferInsert;
export type ChoreAssignmentSelect = typeof choreAssignment.$inferSelect;

export const choreAssignmentRelations = relations(choreAssignment, ({ one }) => ({
  chore: one(chore, {
    fields: [choreAssignment.choreId],
    references: [chore.id],
  }),
  child: one(child, {
    fields: [choreAssignment.childId],
    references: [child.id],
  }),
}));

// ─── Chore Completion ─────────────────────────────────────────────────────────

export const choreCompletion = pgTable("chore_completion", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  choreId: text("chore_id")
    .notNull()
    .references(() => chore.id, { onDelete: "cascade" }),
  childId: text("child_id")
    .notNull()
    .references(() => child.id, { onDelete: "cascade" }),
  status: completionStatusEnum("status").notNull().default("submitted"),
  photoUrl: text("photo_url"),
  pointsAwarded: integer("points_awarded"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export type ChoreCompletionInsert = typeof choreCompletion.$inferInsert;
export type ChoreCompletionSelect = typeof choreCompletion.$inferSelect;

export const choreCompletionRelations = relations(choreCompletion, ({ one }) => ({
  chore: one(chore, {
    fields: [choreCompletion.choreId],
    references: [chore.id],
  }),
  child: one(child, {
    fields: [choreCompletion.childId],
    references: [child.id],
  }),
}));

// ─── Reward ───────────────────────────────────────────────────────────────────

export const reward = pgTable("reward", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  parentId: text("parent_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  pointCost: integer("point_cost").notNull().default(50),
  isActive: boolean("is_active").notNull().default(true),
  icon: text("icon"),
  // Redemption limits: null = unlimited
  // Types: "per_child_week" | "per_child_month" | "all_week" | "all_month"
  redemptionLimitType: text("redemption_limit_type"),
  redemptionLimitCount: integer("redemption_limit_count"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type RewardInsert = typeof reward.$inferInsert;
export type RewardSelect = typeof reward.$inferSelect;

export const rewardRelations = relations(reward, ({ one, many }) => ({
  parent: one(user, {
    fields: [reward.parentId],
    references: [user.id],
  }),
  redemptions: many(rewardRedemption),
}));

// ─── Reward Redemption ────────────────────────────────────────────────────────

export const rewardRedemption = pgTable("reward_redemption", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  rewardId: text("reward_id")
    .notNull()
    .references(() => reward.id, { onDelete: "cascade" }),
  childId: text("child_id")
    .notNull()
    .references(() => child.id, { onDelete: "cascade" }),
  status: redemptionStatusEnum("status").notNull().default("pending"),
  pointsSpent: integer("points_spent").notNull(),
  redeemedAt: timestamp("redeemed_at").notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export type RewardRedemptionInsert = typeof rewardRedemption.$inferInsert;
export type RewardRedemptionSelect = typeof rewardRedemption.$inferSelect;

export const rewardRedemptionRelations = relations(rewardRedemption, ({ one }) => ({
  reward: one(reward, {
    fields: [rewardRedemption.rewardId],
    references: [reward.id],
  }),
  child: one(child, {
    fields: [rewardRedemption.childId],
    references: [child.id],
  }),
}));

// ─── Point Transaction ────────────────────────────────────────────────────────

export const pointTransaction = pgTable("point_transaction", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  childId: text("child_id")
    .notNull()
    .references(() => child.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  reason: text("reason"),
  referenceId: text("reference_id"),
  referenceType: transactionRefTypeEnum("reference_type"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type PointTransactionInsert = typeof pointTransaction.$inferInsert;
export type PointTransactionSelect = typeof pointTransaction.$inferSelect;

export const pointTransactionRelations = relations(pointTransaction, ({ one }) => ({
  child: one(child, {
    fields: [pointTransaction.childId],
    references: [child.id],
  }),
}));

// ─── Bonus ────────────────────────────────────────────────────────────────────

/** Something parents like to give extra points for. Giving it writes a pointTransaction with this title as its reason. */
export const bonus = pgTable("bonus", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  parentId: text("parent_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  icon: text("icon"),
  points: integer("points").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type BonusSelect = typeof bonus.$inferSelect;

// ─── Team Goal ────────────────────────────────────────────────────────────────

/** Something the children save for together. What they put in are pointTransactions with referenceType "team". */
export const teamGoal = pgTable(
  "team_goal",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    parentId: text("parent_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    icon: text("icon"),
    target: integer("target").notNull(),
    endedAt: timestamp("ended_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("one_team_goal_at_a_time").on(t.parentId).where(sql`${t.endedAt} is null`)]
);

export type TeamGoalSelect = typeof teamGoal.$inferSelect;

// ─── Other grown-ups ──────────────────────────────────────────────────────────

// A family is known by the user id of the parent who started it: that is every `parentId` in this file.
/** Someone else who looks after that family. */
export const familyMember = pgTable("family_member", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  familyId: text("family_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const familyMemberRelations = relations(familyMember, ({ one }) => ({
  user: one(user, { fields: [familyMember.userId], references: [user.id] }),
}));

/** The one open invite of a family. It is gone once somebody used it. */
export const familyInvite = pgTable("family_invite", {
  familyId: text("family_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  codeHash: text("code_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
});

// ─── Better-Auth Tables ───────────────────────────────────────────────────────

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export type UserAccountSelect = typeof user.$inferSelect;
export type UserAccountInsert = typeof user.$inferInsert;

export const userRelations = relations(user, ({ one, many }) => ({
  parentAccount: one(parentAccount, {
    fields: [user.id],
    references: [parentAccount.id],
  }),
  children: many(child),
  chores: many(chore),
  rewards: many(reward),
}));

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  // Kids are using this device. The parent PIN opens the parent area again.
  locked: boolean("locked").notNull().default(false),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export type SessionSelect = typeof session.$inferSelect;
export type SessionInsert = typeof session.$inferInsert;

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});
