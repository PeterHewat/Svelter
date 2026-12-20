import type { GenericCtx } from "@convex-dev/better-auth";

import type { DataModel } from "../_generated/dataModel";
import { createAuth } from "../auth";

/**
 * Static Better Auth instance for `npx auth generate` (schema generation) only.
 * Never imported at runtime.
 */
export const auth = createAuth({} as GenericCtx<DataModel>);
