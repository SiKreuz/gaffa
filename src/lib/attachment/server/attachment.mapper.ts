import { toDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { attachmentSchema } from "../attachment.types";
import type { Attachment } from "../attachment.types";

type AttachmentRow = Scalars<Models.Attachment> & { uploadedBy: { name: string } | null };

function firstName(name: string): string {
  return name.trim().split(/\s+/u)[0] ?? "";
}

export function toAttachment(row: AttachmentRow): Attachment {
  return attachmentSchema.parse({
    id: row.id,
    name: row.name,
    kind: row.kind,
    mimeType: row.mimeType,
    size: row.size,
    uploadedBy: row.uploadedBy ? firstName(row.uploadedBy.name) || null : null,
    createdAt: toDate(row.createdAt),
  });
}
