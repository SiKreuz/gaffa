import { fileResponse } from "#lib/attachment/server/fileResponse.js";
import { openInvoice } from "#lib/finance/server/invoiceList.service.js";
import { invoiceIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId, signedInUser } from "#lib/server/forms.js";
import { can } from "#lib/user/permissions.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, url, locals }) => {
  const user = signedInUser(locals);
  const found = await openInvoice(getDb(), config.dataDir, {
    id: routeId(invoiceIdSchema, params.id, "invoice"),
    actor: { id: user.id, finance: can(user.roles, "finance") },
  });
  if (!found) {
    notFound("invoice");
  }
  return fileResponse(found.file, found.served, url.searchParams.has("download"));
};
