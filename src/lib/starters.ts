import type { PartOfDay } from "./chores";

type StarterChore = {
  id: string;
  title: string;
  description?: string;
  icon: string;
  points: number;
  often?: "daily" | "weekly";
  partOfDay?: PartOfDay;
  timerMinutes?: number;
};
type StarterReward = { id: string; title: string; description?: string; icon: string; cost: number };

/** What a family can start its bonus list with. */
export const BONUSES = [
  { title: "Being kind", icon: "💛", points: 5 },
  { title: "Sharing", icon: "🤝", points: 5 },
  { title: "Being patient", icon: "🐢", points: 5 },
  { title: "Helping without being asked", icon: "🙌", points: 10 },
  { title: "Trying something hard", icon: "🧗", points: 10 },
  { title: "Telling the truth", icon: "💬", points: 10 },
];

/** Ready-made lists, one for each age stage in lib/screen.ts. Ids are only used to say which ones were ticked. */
export const STARTERS: Record<string, { chores: StarterChore[]; rewards: StarterReward[] }> = {
  little: {
    chores: [
      { id: "l-dressed", title: "Get dressed", icon: "👕", points: 5, partOfDay: "morning" },
      { id: "l-teeth-am", title: "Brush your teeth", description: "Top, bottom and the back ones", icon: "🪥", points: 5, partOfDay: "morning", timerMinutes: 2 },
      { id: "l-shoes", title: "Put your shoes away", icon: "👟", points: 5, partOfDay: "afternoon" },
      { id: "l-toys", title: "Tidy your toys", description: "Everything back in its box", icon: "🧸", points: 10, partOfDay: "afternoon", timerMinutes: 5 },
      { id: "l-plate", title: "Carry your plate to the kitchen", icon: "🍽️", points: 5, partOfDay: "evening" },
      { id: "l-teeth-pm", title: "Brush your teeth for bed", icon: "🌙", points: 5, partOfDay: "evening", timerMinutes: 2 },
    ],
    rewards: [
      { id: "l-story", title: "One more story", icon: "📖", cost: 30 },
      { id: "l-park", title: "Trip to the park", icon: "🛝", cost: 60 },
      { id: "l-dinner", title: "Choose dinner", icon: "🍕", cost: 80 },
      { id: "l-toy", title: "A small toy", icon: "🎁", cost: 200 },
    ],
  },
  explorer: {
    chores: [
      { id: "e-bed", title: "Make your bed", icon: "🛏️", points: 5, partOfDay: "morning" },
      { id: "e-bag", title: "Pack your school bag", icon: "🎒", points: 5, partOfDay: "evening" },
      { id: "e-homework", title: "Do your homework", icon: "✏️", points: 15, partOfDay: "afternoon" },
      { id: "e-table", title: "Set the table", icon: "🍽️", points: 10, partOfDay: "evening" },
      { id: "e-read", title: "Read for 20 minutes", description: "Any book you like", icon: "📚", points: 15, partOfDay: "evening", timerMinutes: 20 },
      { id: "e-room", title: "Tidy your room", description: "Floor clear, clothes in the basket", icon: "🧹", points: 25, often: "weekly" },
      { id: "e-plants", title: "Water the plants", icon: "🌱", points: 10, often: "weekly" },
    ],
    rewards: [
      { id: "e-late", title: "Stay up 30 minutes later", icon: "🌙", cost: 60 },
      { id: "e-game", title: "An hour of games", icon: "🎮", cost: 80 },
      { id: "e-film", title: "Pick the film", icon: "🎬", cost: 100 },
      { id: "e-friend", title: "Friend for a sleepover", icon: "⛺", cost: 300 },
    ],
  },
  teen: {
    chores: [
      { id: "t-dishes", title: "Empty the dishwasher", icon: "🍽️", points: 10 },
      { id: "t-kitchen", title: "Clean up after dinner", icon: "🧽", points: 15, partOfDay: "evening" },
      { id: "t-laundry", title: "Do your laundry", description: "Washed, dried and put away", icon: "🧺", points: 30, often: "weekly" },
      { id: "t-hoover", title: "Hoover your room", icon: "🧹", points: 25, often: "weekly" },
      { id: "t-bins", title: "Take the bins out", icon: "🗑️", points: 15, often: "weekly" },
      { id: "t-cook", title: "Cook dinner once", icon: "🍳", points: 50, often: "weekly" },
    ],
    rewards: [
      { id: "t-lift", title: "A lift, no questions", icon: "🚗", cost: 100 },
      { id: "t-takeaway", title: "Pick the takeaway", icon: "🍜", cost: 200 },
      { id: "t-skip", title: "Skip one chore", icon: "🛋️", cost: 80 },
      { id: "t-cinema", title: "Cinema with a friend", icon: "🎟️", cost: 400 },
    ],
  },
};
