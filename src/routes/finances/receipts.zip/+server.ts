import { contentDisposition } from "#lib/attachment/server/fileResponse.js";
import { zipGroupOf } from "#lib/finance/receiptZip.schema.js";
import { receiptZip } from "#lib/finance/server/receiptZip.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ url, locals }) => {
  const wanted = zipGroupOf(url.searchParams);
  const zip = wanted && (await receiptZip(getDb(), config.dataDir, wanted, locals.locale));
  if (!zip) {
    notFound("page");
  }
  return new Response(zip.bytes, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": String(zip.bytes.byteLength),
      "Content-Disposition": contentDisposition(zip.name, true),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-cache",
    },
  });
};
