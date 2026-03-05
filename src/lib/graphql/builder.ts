import SchemaBuilder from "@pothos/core";
import type { ChildSelect, UserAccountSelect } from "@/lib/db/schema";

export type CookieStore = {
  token?: string;
  expires?: Date;
  clear?: boolean;
};

export interface GraphQLContext {
  parent: { user: UserAccountSelect } | null;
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
