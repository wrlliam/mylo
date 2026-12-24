import { builder } from "../builder";
import type { ChildSelect } from "@/lib/db/schema";
import { resolveScreen } from "@/lib/screen-schema";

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
    screen: t.string({ resolve: (c) => JSON.stringify(resolveScreen(c.screen, c.age, c.look)) }),
    customScreen: t.boolean({ resolve: (c) => c.screen !== null }),
    // When the house may be empty. The family link shows this type to anyone who has it, so only for the family itself.
    pausedUntil: t.string({
      nullable: true,
      resolve: (c, _args, ctx) => (ctx.parent?.familyId === c.parentId || ctx.child?.child.id === c.id ? c.pausedUntil : null),
    }),
    goalRewardId: t.string({ nullable: true, resolve: (c) => c.goalRewardId }),
    buddyHat: t.string({ nullable: true, resolve: (c) => c.buddyHat }),
    buddyItem: t.string({ nullable: true, resolve: (c) => c.buddyItem }),
    createdAt: t.string({ resolve: (c) => c.createdAt.toISOString() }),
  }),
});
