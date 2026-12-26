import type { BunFile } from "bun";

import { attachmentIdSchema } from "#lib/ids.js";
import type { AttachmentId, GigId, UserId, VenueId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

import { mimeTypeOf } from "../attachment";
import type { FileOwner } from "../attachment";
import type { AttachmentInput } from "../attachment.schema";
import type { Attachment, BandDocument } from "../attachment.types";
import { toAttachment } from "./attachment.mapper";
import { ownerColumns, ownerExists, ownerOf } from "./attachmentOwner";
import { filePath, ownerFolder, removeFile, removeFolder, saveFile } from "./attachmentStore";
import { listBandDocuments } from "./bandDocument.service";

export type NewAttachment = AttachmentInput & { uploadedById: UserId | null };

export type StoredFile = { attachment: Attachment; file: BunFile };

export async function listAttachments(db: Reader, owner: FileOwner): Promise<Attachment[]> {
  const rows = await db.orm.Attachment.where(ownerColumns(owner))
    .include("uploadedBy", (user) => user.select("name"))
    .orderBy((attachment) => attachment.id.desc())
    .all();
  return rows.map((row) => toAttachment(row));
}

export async function listGigFiles(
  db: Reader,
  gig: { id: GigId; venue: { id: VenueId } | null },
): Promise<{ files: Attachment[]; venueFiles: Attachment[]; bandDocuments: BandDocument[] }> {
  const [files, venueFiles, bandDocuments] = await Promise.all([
    listAttachments(db, { gigId: gig.id }),
    gig.venue ? listAttachments(db, { venueId: gig.venue.id }) : [],
    listBandDocuments(db, { onEveryGig: true }),
  ]);
  return { files, venueFiles, bandDocuments };
}

export async function openAttachment(
  db: Reader,
  dataDir: string,
  { owner, id }: { owner: FileOwner; id: AttachmentId },
): Promise<StoredFile | undefined> {
  const row = await db.orm.Attachment.where({ ...ownerColumns(owner), id })
    .include("uploadedBy", (user) => user.select("name"))
    .first();
  if (!row) {
    return;
  }
  const file = Bun.file(filePath(dataDir, ownerFolder(ownerOf(row)), row.id));
  return (await file.exists()) ? { attachment: toAttachment(row), file } : undefined;
}

export async function createAttachment(
  db: Db,
  dataDir: string,
  owner: FileOwner,
  { file, kind, uploadedById }: NewAttachment,
): Promise<boolean> {
  const id = newId(attachmentIdSchema);
  const columns = ownerColumns(owner);
  const folder = ownerFolder(owner);
  const mimeType = mimeTypeOf(file.name);
  const row = { id, ...columns, name: file.name, kind, mimeType, size: file.size, uploadedById };
  try {
    await saveFile(dataDir, folder, id, file);
    const created = await transaction(db, async (tx) => {
      if (!(await ownerExists(tx, owner))) {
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
  { owner, id }: { owner: FileOwner; id: AttachmentId },
): Promise<void> {
  const deleted = await transaction(db, (tx) =>
    tx.orm.Attachment.where({ ...ownerColumns(owner), id }).deleteFirst(),
  );
  if (deleted) {
    await removeFile(dataDir, ownerFolder(ownerOf(deleted)), deleted.id);
  }
}
