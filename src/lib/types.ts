import type { ChoreState } from "./chores";

/** Shapes the browser gets back from /api/graphql. */
export type Child = {
  id: string;
  name: string;
  age: number; // 0 = not given
  iconSeed: string;
  iconStyle: string;
  pointBalance: number;
  pinEnabled: boolean;
  screen: string; // JSON of Screen
  customScreen: boolean;
};

export type Chore = {
  id: string;
  title: string;
  description: string;
  icon: string;
  pointValue: number;
  requiresPhoto: boolean;
  autoComplete: boolean;
  assignmentType: "all" | "specific" | "age_range";
  assignedChildIds: string[];
  minAge: number;
  maxAge: number;
  isHidden: boolean;
  recurringType: "none" | "daily" | "weekly" | "monthly";
};

export type Reward = {
  id: string;
  title: string;
  description: string;
  pointCost: number;
  icon: string;
  redemptionLimitType: string | null;
  redemptionLimitCount: number | null;
};

export type Completion = {
  id: string;
  childId: string;
  choreTitle: string;
  chorePoints: number;
  status: "pending" | "submitted" | "approved" | "rejected";
  photoUrl: string;
  pointsAwarded: number;
  submittedAt: string;
};

export type Redemption = {
  id: string;
  childId: string;
  rewardTitle: string;
  pointsSpent: number;
  redeemedAt: string;
};

export type Transaction = {
  id: string;
  amount: number;
  reason: string;
  referenceType: "chore" | "reward" | "manual" | "";
  createdAt: string;
};

export type KidChore = Pick<Chore, "id" | "title" | "description" | "icon" | "pointValue" | "requiresPhoto"> & {
  state: ChoreState;
};
export type KidReward = Pick<Reward, "id" | "title" | "description" | "icon" | "pointCost"> & { pending: boolean };

export const CHILD_FIELDS =
  "id name age iconSeed iconStyle pointBalance pinEnabled screen customScreen";
export const CHORE_FIELDS =
  "id title description icon pointValue requiresPhoto autoComplete assignmentType assignedChildIds minAge maxAge isHidden recurringType";
export const REWARD_FIELDS =
  "id title description pointCost icon redemptionLimitType redemptionLimitCount";
export const COMPLETION_FIELDS =
  "id childId choreTitle chorePoints status photoUrl pointsAwarded submittedAt";
export const REDEMPTION_FIELDS = "id childId rewardTitle pointsSpent redeemedAt";
export const HISTORY_FIELDS = "id amount reason referenceType createdAt";

/** Longest idea a parent can send, in characters. */
export const IDEA_LENGTH = 1000;
