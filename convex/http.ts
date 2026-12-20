import { httpRouter } from "convex/server";

import { httpAction } from "./_generated/server";
import { authComponent, createAuth } from "./auth";
import {
  anonymousAuthErrorResponse,
  anonymousAuthJsonResponse,
  anonymousAuthOptionsResponse,
  issueAnonymousSession,
  parseAnonymousAuthBody,
} from "./lib/anonymous_session";
import { isE2eBetterAuthProvisionAllowed } from "./lib/e2e_better_auth";
import {
  e2eProvisionOptionsResponse,
  handleE2eBetterAuthProvision,
} from "./lib/e2e_better_auth_http";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth, { cors: true });

http.route({
  path: "/auth/anonymous",
  method: "OPTIONS",
  handler: httpAction(async () => anonymousAuthOptionsResponse()),
});

http.route({
  path: "/auth/anonymous",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const existingUserId = await parseAnonymousAuthBody(request);
      const payload = await issueAnonymousSession(ctx, existingUserId);
      return anonymousAuthJsonResponse(payload);
    } catch (error) {
      return anonymousAuthErrorResponse(error);
    }
  }),
});

if (isE2eBetterAuthProvisionAllowed()) {
  http.route({
    path: "/auth/e2e/provision",
    method: "OPTIONS",
    handler: httpAction(async (_ctx, request) =>
      e2eProvisionOptionsResponse(request),
    ),
  });
  http.route({
    path: "/auth/e2e/provision",
    method: "POST",
    handler: httpAction(async (ctx, request) =>
      handleE2eBetterAuthProvision(ctx, request),
    ),
  });
}

export default http;
