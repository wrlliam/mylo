import { z } from "zod";
import { BLOCKS, stageForAge, type Screen } from "./screen";

// Server-only half of lib/screen.ts, so zod stays out of the browser bundle.
const colour = z.string().regex(/^#[0-9a-f]{6}$/i, "Colours look like #2f7a37");

export const screenSchema = z.object({
  scene: z.enum(["meadow", "ocean", "space", "none"]),
  background: colour,
  accent: colour,
  font: z.enum(["round", "clean", "mono"]),
  size: z.enum(["large", "medium", "small"]),
  layout: z.enum(["tiles", "list"]),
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
}) satisfies z.ZodType<Screen>;

/** The screen to show: the parent's own, or the one for the child's age if there is none (or it no longer fits). */
export function resolveScreen(stored: unknown, age?: number | null): Screen {
  const custom = screenSchema.safeParse(stored);
  return custom.success ? custom.data : stageForAge(age).screen;
}
