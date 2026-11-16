import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { readAppIcon } from "#lib/settings/server/logo.service.js";
import { getBranding } from "#lib/settings/server/settings.service.js";
import { touchIconResponse } from "#lib/settings/server/touchIconResponse.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ request }) => {
  const db = getDb();
  const { brandColor } = await getBranding(db);
  const icon = await readAppIcon(db, config.dataDir);
  return touchIconResponse(brandColor, icon, request.headers.get("If-None-Match"));
};
