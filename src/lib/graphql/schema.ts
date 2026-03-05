import { builder } from "./builder";

// Types
import "./types/parent";
import "./types/child";
import "./types/chore";
import "./types/reward";
import "./types/points";

// Resolvers
import "./resolvers/queries";
import "./resolvers/mutations/auth";
import "./resolvers/mutations/parent";
import "./resolvers/mutations/child";

export const schema = builder.toSchema();
