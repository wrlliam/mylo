import type { BonusSelect } from "@/lib/db/schema";
import { builder } from "../builder";

export const BonusType = builder.objectRef<BonusSelect>("Bonus").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    title: t.exposeString("title"),
    icon: t.string({ resolve: (b) => b.icon ?? "" }),
    points: t.exposeInt("points"),
  }),
});
