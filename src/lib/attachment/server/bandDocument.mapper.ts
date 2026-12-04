import { toDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { bandDocumentSchema } from "../attachment.types";
import type { BandDocument } from "../attachment.types";

export function toBandDocument(row: Scalars<Models.BandDocument>): BandDocument {
  return bandDocumentSchema.parse({
    id: row.id,
    title: row.title,
    kind: row.kind,
    name: row.name,
    mimeType: row.mimeType,
    size: row.size,
    version: row.version,
    onEveryGig: row.onEveryGig,
    updatedAt: toDate(row.updatedAt),
  });
}
