import type { BunFile } from "bun";

import { bandDocumentIdSchema, fileIdSchema } from "#lib/ids.js";
import type { BandDocumentId, FileId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

import { mimeTypeOf } from "../attachment";
import type { BandDocumentInput } from "../attachment.schema";
import type { BandDocument } from "../attachment.types";
import { filePath, bandDocumentFolder as folder, removeFile, saveFile } from "./attachmentStore";
import { toBandDocument } from "./bandDocument.mapper";

type Uploader = { updatedById: UserId | null };

function fileColumns(fileId: FileId, file: File) {
  return { fileId, name: file.name, mimeType: mimeTypeOf(file.name), size: file.size };
}

async function withStoredFile<R>(
  dataDir: string,
  { fileId, file }: { fileId: FileId; file: File },
  write: () => Promise<R>,
): Promise<R> {
  try {
    await saveFile(dataDir, folder, fileId, file);
    return await write();
  } catch (error) {
    await removeFile(dataDir, folder, fileId);
    throw error;
  }
}

export async function listBandDocuments(
  db: Reader,
  { onEveryGig = false } = {},
): Promise<BandDocument[]> {
  const query = onEveryGig ? db.orm.BandDocument.where({ onEveryGig: true }) : db.orm.BandDocument;
  const rows = await query.orderBy((document) => document.position.asc()).all();
  return rows.map((row) => toBandDocument(row));
}

export async function openBandDocument(
  db: Reader,
  dataDir: string,
  id: BandDocumentId,
): Promise<{ document: BandDocument; file: BunFile } | undefined> {
  const row = await db.orm.BandDocument.where({ id }).first();
  if (!row) {
    return;
  }
  const file = Bun.file(filePath(dataDir, folder, row.fileId));
  return (await file.exists()) ? { document: toBandDocument(row), file } : undefined;
}

export async function addBandDocument(
  db: Db,
  dataDir: string,
  { title, kind, file, updatedById }: BandDocumentInput & Uploader,
): Promise<BandDocumentId> {
  const id = newId(bandDocumentIdSchema);
  const fileId = newId(fileIdSchema);
  await withStoredFile(dataDir, { fileId, file }, () =>
    transaction(db, async (tx) => {
      const last = await tx.orm.BandDocument.orderBy((document) => document.position.desc())
        .select("position")
        .first();
      const position = (last?.position ?? -1) + 1;
      const row = { id, title, kind, position, updatedById, ...fileColumns(fileId, file) };
      await tx.orm.BandDocument.create(row);
    }),
  );
  return id;
}

export async function replaceBandDocument(
  db: Db,
  dataDir: string,
  id: BandDocumentId,
  { file, updatedById }: { file: File } & Uploader,
): Promise<boolean> {
  const fileId = newId(fileIdSchema);
  const replaced = await withStoredFile(dataDir, { fileId, file }, () =>
    transaction(db, async (tx) => {
      const before = await tx.orm.BandDocument.where({ id }).select("fileId", "version").first();
      if (!before) {
        return null;
      }
      await tx.orm.BandDocument.where({ id }).updateFirst({
        ...fileColumns(fileId, file),
        version: before.version + 1,
        updatedById,
        updatedAt: now(),
      });
      return before.fileId;
    }),
  );
  await removeFile(dataDir, folder, replaced ?? fileId);
  return replaced !== null;
}

export async function setBandDocumentOnEveryGig(
  db: Db,
  id: BandDocumentId,
  onEveryGig: boolean,
): Promise<boolean> {
  const updated = await transaction(db, (tx) =>
    tx.orm.BandDocument.where({ id }).updateFirst({ onEveryGig }),
  );
  return updated !== null;
}

export async function deleteBandDocument(
  db: Db,
  dataDir: string,
  id: BandDocumentId,
): Promise<void> {
  const deleted = await transaction(db, (tx) => tx.orm.BandDocument.where({ id }).deleteFirst());
  if (deleted) {
    await removeFile(dataDir, folder, deleted.fileId);
  }
}
