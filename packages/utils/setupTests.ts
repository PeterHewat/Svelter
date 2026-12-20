import { setupMatchMedia } from "@repo/test-utils";

import { ensureLocalStoragePolyfill } from "./src/storage";

ensureLocalStoragePolyfill();
setupMatchMedia();
