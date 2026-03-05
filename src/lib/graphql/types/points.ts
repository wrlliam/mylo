import { builder } from "../builder";
import type { PointTransactionSelect } from "@/lib/db/schema";

export const PointTransactionType = builder.objectRef<PointTransactionSelect>("PointTransaction").implement({
  fields: (t) => ({
    id: t.exposeString("id"),
    childId: t.exposeString("childId"),
    amount: t.exposeInt("amount"),
    reason: t.string({ resolve: (p) => p.reason ?? "" }),
    referenceId: t.string({ resolve: (p) => p.referenceId ?? "" }),
    referenceType: t.string({ resolve: (p) => p.referenceType ?? "" }),
    createdAt: t.string({ resolve: (p) => p.createdAt.toISOString() }),
  }),
});
