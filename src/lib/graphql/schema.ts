import { builder } from "./builder";

// Types
import "./types/parent";
import "./types/child";
import "./types/chore";
import "./types/reward";
import "./types/points";
import "./types/team";

// Resolvers
import "./resolvers/queries";
import "./resolvers/mutations/auth";
import "./resolvers/mutations/parent";
import "./resolvers/mutations/child";
import "./resolvers/mutations/family";
import "./resolvers/mutations/team";

export const schema = builder.toSchema();
