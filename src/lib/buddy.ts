/** Things the buddy gets as chores add up, in order. The drawings are in components/child/Wear.tsx. */
export const WEAR = [
  { id: "party", name: "Party hat", kind: "hat", chores: 3 },
  { id: "balloon", name: "Balloon", kind: "item", chores: 8 },
  { id: "cap", name: "Cap", kind: "hat", chores: 15 },
  { id: "ball", name: "Football", kind: "item", chores: 25 },
  { id: "wizard", name: "Wizard hat", kind: "hat", chores: 40 },
  { id: "wand", name: "Wand", kind: "item", chores: 60 },
  { id: "crown", name: "Crown", kind: "hat", chores: 100 },
] as const;

export type Wear = (typeof WEAR)[number];
export type WearKind = Wear["kind"];
/** What the child chose: an id from WEAR, "none", or null for the newest one they have. */
export type Outfit = { buddyHat: string | null; buddyItem: string | null };

export const unlocked = (chores: number) => WEAR.filter((w) => chores >= w.chores);

export function wearing(chores: number, outfit: Outfit): Record<WearKind, Wear["id"] | null> {
  const pick = (kind: WearKind, choice: string | null) => {
    if (choice === "none") return null;
    const own = unlocked(chores).filter((w) => w.kind === kind);
    return (own.find((w) => w.id === choice) ?? own.at(-1))?.id ?? null;
  };
  return { hat: pick("hat", outfit.buddyHat), item: pick("item", outfit.buddyItem) };
}

/** A bit bigger with everything it gets, in pixels. */
export const buddySize = (chores: number) => 64 + unlocked(chores).length * 6;
