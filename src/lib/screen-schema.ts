import { z } from "zod";
import { BLOCKS, CORNERS, SYMBOLS, stageForAge, type Look, type Screen } from "./screen";

// Server-only half of lib/screen.ts, so zod stays out of the browser bundle.
const keys = <T extends object>(o: T) => z.enum(Object.keys(o) as [Extract<keyof T, string>]);
const pageName = z.string().trim().min(1, "Pages need a name").max(12, "Keep page names under 12 letters");
const colour = z.string().regex(/^#[0-9a-f]{6}$/i, "Colours look like #2f7a37");

// A default means: screens saved before the setting existed keep looking the way they did.
export const screenSchema = z.object({
  scene: z.enum(["meadow", "ocean", "space", "dinosaurs", "castle", "snow", "none"]),
  background: colour,
  accent: colour,
  font: z.enum(["round", "clean", "mono"]),
  symbol: keys(SYMBOLS).default("star"),
  corners: keys(CORNERS).default("round"),
  size: z.enum(["large", "medium", "small"]),
  layout: z.enum(["tiles", "list", "one"]),
  blocks: z
    .array(z.enum(BLOCKS))
    .refine((b) => new Set(b).size === b.length && b.includes("chores"), "Chores have to stay on the screen"),
  rewards: z.boolean(),
  history: z.boolean(),
  celebrate: z.boolean(),
  sounds: z.boolean(),
  readAloud: z.boolean(),
  currency: z.string().trim().min(1, "Points need a name").max(12, "Keep the points name under 12 letters"),
  greeting: z.string().trim().max(40, "Keep the headline under 40 letters"),
  cheer: z.string().trim().max(40, "Keep the cheer under 40 letters").default(""),
  choresName: pageName.default("Chores"),
  rewardsName: pageName.default("Rewards"),
  kidLook: z.boolean().default(false),
  badges: z.boolean().default(false),
  buddyGrows: z.boolean().default(false),
}) satisfies z.ZodType<Screen>;

export const lookSchema = screenSchema.pick({
  scene: true,
  background: true,
  accent: true,
  font: true,
  symbol: true,
}) satisfies z.ZodType<Look>;

/**
 * The screen to show: the parent's own, or the one for the child's age if there is none (or it no longer fits),
 * with the child's own look over it while the parent allows that.
 */
export function resolveScreen(stored: unknown, age?: number | null, look?: unknown): Screen {
  const custom = screenSchema.safeParse(stored);
  const screen = custom.success ? custom.data : stageForAge(age).screen;
  const own = lookSchema.safeParse(look);
  return screen.kidLook && own.success ? { ...screen, ...own.data } : screen;
}
