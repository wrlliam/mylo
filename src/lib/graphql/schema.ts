import { builder } from "./builder";

// Types
import "./types/parent";
import "./types/child";
import "./types/chore";
import "./types/reward";
import "./types/points";
import "./types/bonus";
import "./types/team";

// Resolvers
import "./resolvers/queries";
import "./resolvers/mutations/auth";
import "./resolvers/mutations/parent";
import "./resolvers/mutations/child";
import "./resolvers/mutations/family";
import "./resolvers/mutations/team";
import "./resolvers/mutations/bonus";

export const schema = builder.toSchema();
