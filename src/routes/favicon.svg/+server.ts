import { getDb } from "#lib/server/context.js";
import { faviconResponse } from "#lib/settings/server/faviconResponse.js";
import { getBranding } from "#lib/settings/server/settings.service.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request }) => {
  const { brandColor } = await getBranding(getDb());
  return faviconResponse(brandColor, request.headers.get("If-None-Match"));
};
