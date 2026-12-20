/**
 * Better Auth adapter functions for the locally installed component.
 *
 * Better Auth's Convex client calls these against the component's tables
 * (`convex/betterAuth/schema.ts`). Some are cast to the generated component
 * API: their inferred types cannot be named in declaration output (TS2883).
 */
import { createApi } from "@convex-dev/better-auth";

import { createAuthOptions } from "../auth";
import type { ComponentApi } from "./_generated/component.js";
import schema from "./schema";

const adapterApi = createApi(schema, createAuthOptions);

export const create = adapterApi.create;
export const findOne = adapterApi.findOne;
export const findMany = adapterApi.findMany;
export const updateOne =
  adapterApi.updateOne as unknown as ComponentApi["adapter"]["updateOne"];
export const updateMany =
  adapterApi.updateMany as unknown as ComponentApi["adapter"]["updateMany"];
export const deleteOne =
  adapterApi.deleteOne as unknown as ComponentApi["adapter"]["deleteOne"];
export const deleteMany =
  adapterApi.deleteMany as unknown as ComponentApi["adapter"]["deleteMany"];
export const consumeOne =
  adapterApi.consumeOne as unknown as ComponentApi["adapter"]["consumeOne"];
export const incrementOne =
  adapterApi.incrementOne as unknown as ComponentApi["adapter"]["incrementOne"];
