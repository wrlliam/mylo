import { builder } from "../builder";
import type { ChildSelect } from "@/lib/db/schema";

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
    createdAt: t.string({ resolve: (c) => c.createdAt.toISOString() }),
  }),
});
