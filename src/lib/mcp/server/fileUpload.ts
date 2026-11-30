import {
  attachmentInputSchema,
  bandDocumentInputSchema,
} from "#lib/attachment/attachment.schema.js";
import { createAttachment } from "#lib/attachment/server/attachment.service.js";
import { addBandDocument } from "#lib/attachment/server/bandDocument.service.js";

import { formInput } from "./formInput";
import type { Outcome } from "./formInput";
import type { UploadStore } from "./receiptUpload";
import { done, refused } from "./tool";
import type { TargetOf } from "./uploadTickets";

export async function storeGigFile(
  { db, dataDir, user }: UploadStore,
  { gigId, fileKind }: TargetOf<"gigFile">,
  file: File,
): Promise<Outcome<unknown>> {
  const parsed = formInput(attachmentInputSchema, { kind: fileKind, file });
  if (!parsed.ok) {
    return parsed;
  }
  const upload = { ...parsed.data, uploadedById: user.id };
  return (await createAttachment(db, dataDir, { gigId }, upload))
    ? done({ gigId, fileName: file.name })
    : refused("Gig not found.");
}

export async function storeBandDocument(
  { db, dataDir, user }: UploadStore,
  { title, fileKind }: TargetOf<"bandDocument">,
  file: File,
): Promise<Outcome<unknown>> {
  const parsed = formInput(bandDocumentInputSchema, { title, kind: fileKind, file });
  if (!parsed.ok) {
    return parsed;
  }
  const id = await addBandDocument(db, dataDir, { ...parsed.data, updatedById: user.id });
  return done({ id });
}
