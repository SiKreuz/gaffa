import { fileResponse } from "#lib/attachment/server/fileResponse.js";
import { entryAccess } from "#lib/finance/entryAccess.js";
import { openReceipt } from "#lib/finance/server/receipt.service.js";
import { ledgerEntryIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId, signedInUser } from "#lib/server/forms.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url, locals }) => {
  const user = signedInUser(locals);
  const found = await openReceipt(getDb(), config.dataDir, {
    id: routeId(ledgerEntryIdSchema, params.id, "receipt"),
    actor: { id: user.id, access: entryAccess(user.roles) },
  });
  if (!found) {
    notFound("receipt");
  }
  return fileResponse(found.file, found.receipt, url.searchParams.has("download"));
};
