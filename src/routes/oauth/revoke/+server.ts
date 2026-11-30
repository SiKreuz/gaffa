import { revoke } from "#lib/oauth/server/endpoints.js";
import { tokenRequestAllowed, tooManyRequests } from "#lib/oauth/server/limits.js";
import { getDb } from "#lib/server/context.js";

import type { RequestHandler } from "./$types";

export const POST: RequestHandler = ({ request, getClientAddress }) =>
  tokenRequestAllowed(getClientAddress()) ? revoke(getDb(), request) : tooManyRequests();
