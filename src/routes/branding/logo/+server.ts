import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { openBrandImage } from "#lib/settings/server/logo.service.js";
import { logoResponse } from "#lib/settings/server/logoResponse.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => {
  const logo = await openBrandImage(getDb(), config.dataDir, "logo");
  if (!logo) {
    notFound("logo");
  }
  return logoResponse(logo.file, logo.format);
};
