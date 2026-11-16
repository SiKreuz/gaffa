import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { openLogo } from "#lib/settings/server/logo.service.js";
import { logoResponse } from "#lib/settings/server/logoResponse.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => {
  const logo = await openLogo(getDb(), config.dataDir);
  if (!logo) {
    notFound("logo");
  }
  return logoResponse(logo.file, logo.format);
};
