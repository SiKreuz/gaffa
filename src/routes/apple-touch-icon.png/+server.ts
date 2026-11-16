import { getDb } from "#lib/server/context.js";
import { getBranding } from "#lib/settings/server/settings.service.js";
import { touchIconResponse } from "#lib/settings/server/touchIconResponse.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request }) => {
  const { brandColor } = await getBranding(getDb());
  return touchIconResponse(brandColor, request.headers.get("If-None-Match"));
};
