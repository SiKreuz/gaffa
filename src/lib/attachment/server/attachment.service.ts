import type { BunFile } from "bun";

import { hasGig } from "#lib/gig/server/gig.service.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import { mimeTypeOf } from "../attachment";
import type { FileOwner } from "../attachment";
import type { AttachmentInput } from "../attachment.schema";
import type { Attachment, BandDocument } from "../attachment.types";
import { toAttachment } from "./attachment.mapper";
import { filePath, ownerFolder, removeFile, removeFolder, saveFile } from "./attachmentStore";
import { listBandDocuments } from "./bandDocument.service";

export type NewAttachment = AttachmentInput & { uploadedById: string | null };

export type StoredFile = { attachment: Attachment; file: BunFile };

function ownerOf(row: { gigId: string | null; venueId: string | null }): FileOwner {
  if (row.gigId !== null) {
    return { gigId: row.gigId };
  }
  if (row.venueId !== null) {
    return { venueId: row.venueId };
  }
  throw new Error("An attachment belongs to exactly one gig or venue");
}

function ownerColumns(owner: FileOwner): { gigId: string | null; venueId: string | null } {
  if ("gigId" in owner && "venueId" in owner) {
    throw new Error("An attachment belongs to exactly one gig or venue");
  }
  return "gigId" in owner
    ? { gigId: owner.gigId, venueId: null }
    : { gigId: null, venueId: owner.venueId };
}

function ownerExists(tx: Tx, owner: FileOwner): Promise<boolean> {
  return "gigId" in owner ? hasGig(tx, owner.gigId) : hasVenue(tx, owner.venueId);
}

export async function listAttachments(db: Reader, owner: FileOwner): Promise<Attachment[]> {
  const rows = await db.orm.Attachment.where(ownerColumns(owner))
    .include("uploadedBy", (user) => user.select("name"))
    .orderBy((attachment) => attachment.id.desc())
    .all();
  return rows.map((row) => toAttachment(row));
}

export async function listGigFiles(
  db: Reader,
  gig: { id: string; venue: { id: string } | null },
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
  { owner, id }: { owner: FileOwner; id: string },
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
  const id = newId();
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
  { owner, id }: { owner: FileOwner; id: string },
): Promise<void> {
  const deleted = await transaction(db, (tx) =>
    tx.orm.Attachment.where({ ...ownerColumns(owner), id }).delete(),
  );
  if (deleted) {
    await removeFile(dataDir, ownerFolder(ownerOf(deleted)), deleted.id);
  }
}
