import SchemaBuilder from "@pothos/core";
import type { auth } from "@/lib/auth/server";
import type { ChildSelect } from "@/lib/db/schema";

export type CookieStore = {
  token?: string;
  expires?: Date;
  clear?: boolean;
};

export interface GraphQLContext {
  /** The parent signed in on this device, also while the parent area is locked. */
  session: typeof auth.$Infer.Session | null;
  /**
   * The same parent, but null while locked. Check this one before showing or changing anything.
   * Everything in a family hangs on `familyId`. `user.id` is only this person, for their PIN.
   */
  parent: (Pick<typeof auth.$Infer.Session, "user"> & { familyId: string }) | null;
  child: { child: ChildSelect } | null;
  req: Request;
  _cookieStore?: CookieStore;
}

export const builder = new SchemaBuilder<{
  Context: GraphQLContext;
}>({});

// Pre-register Mutation type so mutationFields() calls across resolver files work.
// queryType is defined with fields in resolvers/queries.ts; this just seeds Mutation.
builder.mutationType({});
