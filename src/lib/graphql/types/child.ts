import { builder } from "../builder";
import type { ChildSelect } from "@/lib/db/schema";
import { resolveScreen } from "@/lib/screen-schema";

const screenOf = (c: ChildSelect) => JSON.stringify(resolveScreen(c.screen, c.age, c.kidLook ? c.look : null));

/** A child on the "who's there?" page. Anyone with the family link sees it, so only what that page needs. */
export const FaceType = builder.objectRef<ChildSelect>("Face").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    name: t.exposeString("name"),
    iconSeed: t.exposeString("iconSeed"),
    iconStyle: t.exposeString("iconStyle"),
    pinEnabled: t.exposeBoolean("pinEnabled"),
    screen: t.string({ resolve: screenOf }),
  }),
});

export const ChildType = builder.objectRef<ChildSelect>("Child").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    parentId: t.exposeString("parentId"),
    name: t.exposeString("name"),
    age: t.int({ resolve: (c) => c.age ?? 0 }),
    iconSeed: t.exposeString("iconSeed"),
    iconStyle: t.exposeString("iconStyle"),
    pointBalance: t.exposeInt("pointBalance"),
    isActive: t.exposeBoolean("isActive"),
    pinEnabled: t.exposeBoolean("pinEnabled"),
    // Always a complete, valid screen (JSON), whether custom or picked by age.
    screen: t.string({ resolve: screenOf }),
    kidLook: t.exposeBoolean("kidLook"),
    customScreen: t.boolean({ resolve: (c) => c.screen !== null }),
    pausedUntil: t.string({ nullable: true, resolve: (c) => c.pausedUntil }),
    goalRewardId: t.string({ nullable: true, resolve: (c) => c.goalRewardId }),
    buddyHat: t.string({ nullable: true, resolve: (c) => c.buddyHat }),
    buddyItem: t.string({ nullable: true, resolve: (c) => c.buddyItem }),
    createdAt: t.string({ resolve: (c) => c.createdAt.toISOString() }),
  }),
});
