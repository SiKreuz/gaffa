import { createMcpHandler } from "@modelcontextprotocol/server";

import { createGaffaServer } from "#lib/mcp/server/server.js";
import { addressSearchConfig, config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { signedInUser } from "#lib/server/forms.js";
import { autoRoutes } from "#lib/travel/server/autoRoute.js";

import type { RequestHandler } from "./$types";

const maxRequestBodySize = 1024 * 1024;

export const POST: RequestHandler = ({ request, locals, fetch }) => {
  const context = {
    db: getDb(),
    user: signedInUser(locals),
    dataDir: config.dataDir,
    origin: config.origin,
    addressSearch: addressSearchConfig(fetch),
    routes: autoRoutes,
  };
  const handler = createMcpHandler(() => createGaffaServer(context), {
    responseMode: "json",
    maxRequestBodySize,
  });
  return handler.fetch(request);
};
