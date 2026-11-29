import { openAttachment } from "#lib/attachment/server/attachment.service.js";
import { fileResponse } from "#lib/attachment/server/fileResponse.js";
import { attachmentIdSchema, venueIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url }) => {
  const found = await openAttachment(getDb(), config.dataDir, {
    owner: { venueId: routeId(venueIdSchema, params.id, "venue") },
    id: routeId(attachmentIdSchema, params.fileId, "file"),
  });
  if (!found) {
    notFound("file");
  }
  return fileResponse(found.file, found.attachment, url.searchParams.has("download"));
};
