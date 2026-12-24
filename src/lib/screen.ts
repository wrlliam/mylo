/** What a child's screen looks like and does. Parents edit it; `null` in the DB means "follow their age". */
export type Screen = {
  scene: "meadow" | "ocean" | "space" | "none";
  background: string;
  accent: string;
  font: "round" | "clean" | "mono";
  size: "large" | "medium" | "small";
  layout: "tiles" | "list";
  /** Shown top to bottom in this order. A block that is missing is hidden. */
  blocks: Block[];
  rewards: boolean;
  history: boolean;
  celebrate: boolean;
  sounds: boolean;
  readAloud: boolean;
  /** What points are called, like "stars" or "coins". */
  currency: string;
  /** Headline. `{name}` becomes the child's name. */
  greeting: string;
};

export const BLOCKS = ["buddy", "week", "goal", "chores"] as const;
export type Block = (typeof BLOCKS)[number];

export const LOOKS = [
  { name: "Meadow", scene: "meadow", background: "#e4f1d4", accent: "#2f7a37" },
  { name: "Ocean", scene: "ocean", background: "#d3ebf5", accent: "#0b6790" },
  { name: "Space", scene: "space", background: "#171a33", accent: "#fdb827" },
  { name: "Sherbet", scene: "none", background: "#fde6ec", accent: "#b8255a" },
  { name: "Paper", scene: "none", background: "#fafafa", accent: "#cf2e2a" },
  { name: "Night", scene: "none", background: "#101011", accent: "#70a1ea" },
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
