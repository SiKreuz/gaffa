import { crewMaySee } from "#lib/attachment/attachment.js";
import { openAttachment } from "#lib/attachment/server/attachment.service.js";
import { fileResponse } from "#lib/attachment/server/fileResponse.js";
import { attachmentIdSchema, gigIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";
import { can } from "#lib/user/permissions.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url, locals }) => {
  const found = await openAttachment(getDb(), config.dataDir, {
    owner: { gigId: routeId(gigIdSchema, params.id, "gig") },
    id: routeId(attachmentIdSchema, params.fileId, "file"),
  });
  if (!found || !(can(locals.user?.roles, "band") || crewMaySee(found.attachment))) {
    notFound("file");
  }
  return fileResponse(found.file, found.attachment, url.searchParams.has("download"));
};
