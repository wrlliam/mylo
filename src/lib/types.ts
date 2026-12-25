import type { Outfit } from "./buddy";
import type { ChoreState, PartOfDay } from "./chores";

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
  kidLook: boolean; // may change their own look
  pausedUntil: string | null; // "2026-12-24", the day chores come back
  goalRewardId: string | null;
} & Outfit;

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
  days: number[]; // 0 = Monday, empty = every day
  rotation: "day" | "week" | "month" | null;
  turn: string | null; // name of the child who has it now, or next
  turnChildId: string | null;
  partOfDay: PartOfDay | null;
  timerMinutes: number; // 0 = no timer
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
  referenceType: "chore" | "reward" | "manual" | "team" | "";
  createdAt: string;
};

/** Something on the list of the Bonus page. */
export type Bonus = { id: string; title: string; icon: string; points: number };

export type TeamGoal = { id: string; title: string; icon: string; target: number; saved: number };

export type KidChore = Pick<Chore, "id" | "title" | "description" | "icon" | "pointValue" | "requiresPhoto"> & {
  state: ChoreState;
} & Partial<Pick<Chore, "turn" | "partOfDay" | "timerMinutes">>;
/** A chore that is a brother's or sister's turn. */
export type OtherTurn = Pick<Chore, "id" | "title" | "turn">;
export type KidReward = Pick<Reward, "id" | "title" | "description" | "icon" | "pointCost"> & { pending: boolean };

export const CHILD_FIELDS =
  "id name age iconSeed iconStyle pointBalance pinEnabled screen customScreen kidLook pausedUntil goalRewardId buddyHat buddyItem";
export const CHORE_FIELDS =
  "id title description icon pointValue requiresPhoto autoComplete assignmentType assignedChildIds minAge maxAge isHidden recurringType days rotation turn turnChildId partOfDay timerMinutes";
export const KID_CHORE_FIELDS = "id title description icon pointValue requiresPhoto state turn partOfDay timerMinutes";
export const TEAM_FIELDS = "id title icon target saved";
export const STATS_FIELDS = "chores bestWeek points rewards team";
export const REWARD_FIELDS =
  "id title description pointCost icon redemptionLimitType redemptionLimitCount";
export const COMPLETION_FIELDS =
  "id childId choreTitle chorePoints status photoUrl pointsAwarded submittedAt";
export const REDEMPTION_FIELDS = "id childId rewardTitle pointsSpent redeemedAt";
export const BONUS_FIELDS = "id title icon points";
export const HISTORY_FIELDS = "id amount reason referenceType createdAt";

/** Longest idea a parent can send, in characters. */
export const IDEA_LENGTH = 1000;
