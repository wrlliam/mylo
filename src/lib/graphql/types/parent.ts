import { builder } from "../builder";
import type { UserAccountSelect } from "@/lib/db/schema";

export const ParentType = builder.objectRef<UserAccountSelect>("Parent").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    name: t.exposeString("name"),
    email: t.exposeString("email"),
  }),
});
