import { receiveUpload } from "#lib/mcp/server/upload.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";

import type { RequestHandler } from "./$types";

export const PUT: RequestHandler = async ({ params, request }) => {
  const outcome = await receiveUpload(getDb(), config.dataDir, params.token, () => request.blob());
  return outcome.ok
    ? Response.json(outcome.data, { status: 201 })
    : Response.json({ error: outcome.error }, { status: 400 });
};
