import { register } from "#lib/oauth/server/endpoints.js";
import { registrationAllowed, tooManyRequests } from "#lib/oauth/server/limits.js";
import { getDb } from "#lib/server/context.js";

import type { RequestHandler } from "./$types";

export const POST: RequestHandler = ({ request, getClientAddress }) =>
  registrationAllowed(getClientAddress()) ? register(getDb(), request) : tooManyRequests();
