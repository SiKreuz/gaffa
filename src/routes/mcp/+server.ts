import { answerMcp } from "#lib/mcp/server/endpoint.js";
import { addressSearchConfig, config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { signedInUser } from "#lib/server/forms.js";
import { autoRoutes } from "#lib/travel/server/autoRoute.js";

import type { RequestHandler } from "./$types";

export const POST: RequestHandler = ({ request, locals, fetch }) => {
  const context = {
    db: getDb(),
    user: signedInUser(locals),
    dataDir: config.dataDir,
    origin: config.origin,
    addressSearch: addressSearchConfig(fetch),
    routes: autoRoutes,
  };
  return answerMcp(context, request);
};
