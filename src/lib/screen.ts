/** What a child's screen looks like and does. Parents edit it; `null` in the DB means "follow their age". */
export type Screen = {
  scene: "meadow" | "ocean" | "space" | "dinosaurs" | "castle" | "snow" | "none";
  background: string;
  accent: string;
  font: "round" | "clean" | "mono";
  /** The shape that stands for points. */
  symbol: keyof typeof SYMBOLS;
  corners: keyof typeof CORNERS;
  size: "large" | "medium" | "small";
  /** `one` shows a single chore at a time. */
  layout: "tiles" | "list" | "one";
  /** Shown top to bottom in this order. A block that is missing is hidden. */
  blocks: Block[];
  rewards: boolean;
  history: boolean;
  celebrate: boolean;
  sounds: boolean;
  readAloud: boolean;
  /** What points are called, like "stars" or "coins". */
  currency: string;
  /** Headline. `{name}` becomes the child's name, here and in `cheer`. */
  greeting: string;
  /** Shown with the falling stars. Empty for none. */
  cheer: string;
  choresName: string;
  rewardsName: string;
  /** Gives the child a page to change their Look and face. */
  kidLook: boolean;
  /** Gives the child a page with what they collected. */
  badges: boolean;
  /** The buddy gets bigger and earns hats as chores add up. Needs the buddy block. */
  buddyGrows: boolean;
};

/** The part a child may change. Stored apart from the parent's screen, and laid over it. */
export const LOOK_KEYS = ["scene", "background", "accent", "font", "symbol"] as const;
export type Look = Pick<Screen, (typeof LOOK_KEYS)[number]>;

export const withName = (text: string, name: string) => text.replaceAll("{name}", name);

export const SYMBOLS = {
  star: { name: "Star", colour: "#fdb827", path: "M12 1c.7 6.4 3.9 10 11 11-7.1 1-10.3 4.6-11 11-.7-6.4-3.9-10-11-11 7.1-1 10.3-4.6 11-11Z" },
  heart: { name: "Heart", colour: "#ec5a68", path: "M12 21.5C5.5 16.6 1.5 12.7 1.5 8.3a5.6 5.6 0 0 1 10.5-2.7 5.6 5.6 0 0 1 10.5 2.7c0 4.4-4 8.3-10.5 13.2Z" },
  gem: { name: "Gem", colour: "#36a3dc", path: "M6.5 3h11L22.5 9.5 12 21.5 1.5 9.5Z" },
  coin: { name: "Coin", colour: "#eda312", path: "M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm0 3.5a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 1.8a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Z" },
  bolt: { name: "Bolt", colour: "#f59324", path: "M14.5 1 3.5 13.8h7L8.8 23l11.7-13.3h-7.3Z" },
  paw: { name: "Paw", colour: "#cf8a52", path: "M12 11.2c3.4 0 6.8 3.9 6.8 7 0 2.4-1.9 3.3-3.5 3.3-1.3 0-2.1-.7-3.3-.7s-2 .7-3.3.7c-1.6 0-3.5-.9-3.5-3.3 0-3.1 3.4-7 6.8-7ZM8.6 2.2a2.3 3.2 0 1 1 0 6.4 2.3 3.2 0 1 1 0-6.4ZM15.4 2.2a2.3 3.2 0 1 1 0 6.4 2.3 3.2 0 1 1 0-6.4ZM3.7 7.8a2.1 2.9 0 1 1 0 5.8 2.1 2.9 0 1 1 0-5.8ZM20.3 7.8a2.1 2.9 0 1 1 0 5.8 2.1 2.9 0 1 1 0-5.8Z" },
} as const;

/** Pixels, for cards, then what sits in them, then small things. */
export const CORNERS = { round: [24, 16, 12], soft: [12, 8, 6], square: [3, 2, 2] } as const;

export const BLOCKS = ["buddy", "week", "goal", "chores"] as const;
export type Block = (typeof BLOCKS)[number];

export const LOOKS = [
  { name: "Meadow", scene: "meadow", background: "#e4f1d4", accent: "#2f7a37" },
  { name: "Ocean", scene: "ocean", background: "#d3ebf5", accent: "#0b6790" },
  { name: "Space", scene: "space", background: "#171a33", accent: "#fdb827" },
  { name: "Dinosaurs", scene: "dinosaurs", background: "#f4ead0", accent: "#a5431f" },
  { name: "Castle", scene: "castle", background: "#ebe3f7", accent: "#6a3da3" },
  { name: "Snow", scene: "snow", background: "#dcebf5", accent: "#1f5f8f" },
  { name: "Sherbet", scene: "none", background: "#fde6ec", accent: "#b8255a" },
  { name: "Paper", scene: "none", background: "#fafafa", accent: "#cf2e2a" },
  { name: "Night", scene: "none", background: "#101011", accent: "#70a1ea" },
  { name: "Mint", scene: "none", background: "#d5f0e4", accent: "#0f6b54" },
  { name: "Lemon", scene: "none", background: "#fdf1b8", accent: "#8a4b00" },
  { name: "Arcade", scene: "none", background: "#1d1030", accent: "#5fe3c0" },
] as const satisfies readonly (Pick<Screen, "scene" | "background" | "accent"> & { name: string })[];

export const STAGES: { id: string; name: string; ages: string; maxAge: number; screen: Screen }[] = [
  {
    id: "little",
    name: "Little",
    ages: "up to 6",
    maxAge: 6,
    screen: {
      scene: "meadow",
      background: "#e4f1d4",
      accent: "#2f7a37",
      font: "round",
      symbol: "star",
      corners: "round",
      size: "large",
      layout: "tiles",
      blocks: ["buddy", "chores", "week"],
      rewards: true,
      history: false,
      celebrate: true,
      sounds: true,
      readAloud: true,
      currency: "stars",
      greeting: "Hello {name}",
      cheer: "Well done, {name}",
      choresName: "Chores",
      rewardsName: "Rewards",
      kidLook: false,
      badges: true,
      buddyGrows: true,
    },
  },
  {
    id: "explorer",
    name: "Explorer",
    ages: "7 to 11",
    maxAge: 11,
    screen: {
      scene: "space",
      background: "#171a33",
      accent: "#fdb827",
      font: "round",
      symbol: "star",
      corners: "round",
      size: "medium",
      layout: "tiles",
      blocks: ["buddy", "goal", "chores", "week"],
      rewards: true,
      history: true,
      celebrate: true,
      sounds: true,
      readAloud: false,
      currency: "points",
      greeting: "Ready, {name}?",
      cheer: "Nice one, {name}",
      choresName: "Chores",
      rewardsName: "Rewards",
      kidLook: true,
      badges: true,
      buddyGrows: true,
    },
  },
  {
    id: "teen",
    name: "Teen",
    ages: "12 and up",
    maxAge: Infinity,
    screen: {
      scene: "none",
      background: "#101011",
      accent: "#70a1ea",
      font: "clean",
      symbol: "star",
      corners: "soft",
      size: "small",
      layout: "list",
      blocks: ["goal", "chores"],
      rewards: true,
      history: true,
      celebrate: false,
      sounds: false,
      readAloud: false,
      currency: "points",
      greeting: "Today",
      cheer: "",
      choresName: "Chores",
      rewardsName: "Rewards",
      kidLook: true,
      badges: false,
      buddyGrows: false,
    },
  },
];

/** Age is optional; without one the middle stage is the safest guess. */
export function stageForAge(age?: number | null) {
  return age ? STAGES.find((s) => age <= s.maxAge)! : STAGES[1];
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const DARK_INK = "#171717";

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Black or white, whichever reads better, so any colour a parent picks stays legible. */
export const inkOn = (hex: string) => (contrast(hex, DARK_INK) >= contrast(hex, "#ffffff") ? DARK_INK : "#ffffff");
