import { contentDisposition } from "#lib/attachment/server/fileResponse.js";
import { getYearBooks } from "#lib/finance/server/yearBooks.service.js";
import { yearParamSchema } from "#lib/finance/year.schema.js";
import { yearCsv, yearLines } from "#lib/finance/yearCsv.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ params, locals }) => {
  const year = yearParamSchema.safeParse(params.year);
  if (!year.success) {
    notFound("page");
  }
  const books = await getYearBooks(getDb(), year.data);
  const csv = yearCsv(yearLines(books), locals.locale);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": contentDisposition(`gaffa-${year.data}.csv`, true),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-cache",
    },
  });
};
