import type { KidChore, KidReward } from "./types";

/** Stand-ins for the landing page, and for previews before a family has added anything. */
export const SAMPLE_CHORES: KidChore[] = [
  { id: "bed", title: "Make your bed", description: "Pillow at the top", icon: "🛏️", pointValue: 5, requiresPhoto: false, state: "todo" },
  { id: "dog", title: "Feed the dog", description: "One scoop, fresh water", icon: "🐶", pointValue: 10, requiresPhoto: false, state: "todo" },
  { id: "table", title: "Set the table", description: "Forks on the left", icon: "🍽️", pointValue: 10, requiresPhoto: false, state: "todo" },
  { id: "read", title: "Read for 20 minutes", description: "Any book you like", icon: "📚", pointValue: 15, requiresPhoto: false, state: "todo" },
];

export const SAMPLE_REWARDS: KidReward[] = [
  { id: "ice", title: "Ice cream", description: "", icon: "🍦", pointCost: 40, pending: false },
  { id: "game", title: "An hour of games", description: "", icon: "🎮", pointCost: 60, pending: false },
  { id: "film", title: "Pick the film", description: "Friday night", icon: "🎬", pointCost: 90, pending: false },
];
