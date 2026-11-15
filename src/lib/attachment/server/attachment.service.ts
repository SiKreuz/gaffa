import type { BunFile } from "bun";

import { hasGig } from "#lib/gig/server/gig.service.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

import { mimeTypeOf } from "../attachment";
import type { AttachmentInput } from "../attachment.schema";
import type { Attachment } from "../attachment.types";
import { toAttachment } from "./attachment.mapper";
import { filePath, gigFolder, removeFile, removeFolder, saveFile } from "./attachmentStore";

export type NewAttachment = AttachmentInput & { uploadedById: string | null };

export async function listGigAttachments(db: Reader, gigId: string): Promise<Attachment[]> {
  const rows = await db.orm.Attachment.where({ gigId })
    .include("uploadedBy", (user) => user.select("name"))
    .orderBy((attachment) => attachment.id.desc())
    .all();
  return rows.map((row) => toAttachment(row));
}

export type StoredFile = { attachment: Attachment; file: BunFile };

export async function openGigAttachment(
  db: Reader,
  dataDir: string,
  { gigId, id }: { gigId: string; id: string },
): Promise<StoredFile | undefined> {
  const row = await db.orm.Attachment.where({ gigId, id })
    .include("uploadedBy", (user) => user.select("name"))
    .first();
  if (!row) {
    return;
  }
  const file = Bun.file(filePath(dataDir, gigFolder(row.gigId), row.id));
  return (await file.exists()) ? { attachment: toAttachment(row), file } : undefined;
}

export async function createGigAttachment(
  db: Db,
  dataDir: string,
  gigId: string,
  { file, kind, uploadedById }: NewAttachment,
): Promise<boolean> {
  const id = newId();
  const folder = gigFolder(gigId);
  const mimeType = mimeTypeOf(file.name);
  const row = { id, gigId, name: file.name, kind, mimeType, size: file.size, uploadedById };
  try {
    await saveFile(dataDir, folder, id, file);
    const created = await transaction(db, async (tx) => {
      if (!(await hasGig(tx, gigId))) {
        return false;
      }
      await tx.orm.Attachment.create(row);
      return true;
    });
    if (!created) {
      await removeFolder(dataDir, folder);
    }
    return created;
  } catch (error) {
    await removeFile(dataDir, folder, id);
    throw error;
  }
}

export async function deleteAttachment(
  db: Db,
  dataDir: string,
  owner: { gigId: string; id: string },
): Promise<void> {
  const deleted = await transaction(db, (tx) => tx.orm.Attachment.where(owner).delete());
  if (deleted) {
    await removeFile(dataDir, gigFolder(deleted.gigId), deleted.id);
  }
}
