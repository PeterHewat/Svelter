import { getAllDocs } from "#lib/docs.ts";

import type { LayoutLoad } from "./$types";

export const load: LayoutLoad = () => {
  return { docs: getAllDocs() };
};
