import { openBandDocument } from "#lib/attachment/server/bandDocument.service.js";
import { fileResponse } from "#lib/attachment/server/fileResponse.js";
import { bandDocumentIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url }) => {
  const found = await openBandDocument(
    getDb(),
    config.dataDir,
    routeId(bandDocumentIdSchema, params.id, "bandDocument"),
  );
  if (!found) {
    notFound("bandDocument");
  }
  return fileResponse(found.file, found.document, url.searchParams.has("download"));
};
