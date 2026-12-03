import type { BunFile } from "bun";

import {
  filePath,
  receiptFolder as folder,
  removeFile,
  saveFile,
} from "#lib/attachment/server/attachmentStore.js";
import type { ServedFile } from "#lib/attachment/server/fileResponse.js";
import { fileIdSchema } from "#lib/ids.js";
import type { LedgerEntryId, UserId } from "#lib/ids.js";
import { newId } from "#lib/server/db.js";
import type { Reader, Tx } from "#lib/server/db.js";
import { getUser } from "#lib/user/server/user.service.js";

import { isOwnEntry, mayEnter } from "../entryAccess";
import type { EntryAccess } from "../entryAccess";
import type { LedgerEntryInput } from "../finance.schema";
import { ownershipOf, toReceiptColumns } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";

export type Actor = { id: UserId; access: EntryAccess };

export type EntryOutcome =
  | "saved"
  | "unbooked"
  | "notFound"
  | "refused"
  | "unknownPerson"
  | "settled"
  | "checked"
  | "booksLocked";

const isSaved = (outcome: EntryOutcome) => outcome === "saved" || outcome === "unbooked";

export type Written = { outcome: EntryOutcome; previous: string | null };

export type ReceiptColumns = ReturnType<typeof toReceiptColumns>;

export async function withReceipt(
  dataDir: string,
  file: File | undefined,
  write: (receipt: ReceiptColumns | undefined) => Promise<Written>,
): Promise<EntryOutcome> {
  const fileId = file === undefined ? undefined : newId(fileIdSchema);
  let written: Written;
  try {
    if (file !== undefined && fileId !== undefined) {
      await saveFile(dataDir, folder, fileId, file);
    }
    written = await write(file && fileId ? toReceiptColumns(fileId, file) : undefined);
  } catch (error) {
    if (fileId !== undefined) {
      await removeFile(dataDir, folder, fileId);
    }
    throw error;
  }
  const obsolete = isSaved(written.outcome) ? written.previous : (fileId ?? null);
  if (obsolete !== null) {
    await removeFile(dataDir, folder, obsolete);
  }
  return written.outcome;
}

export async function inputRefusal(
  tx: Tx,
  actor: Actor,
  input: LedgerEntryInput,
  kept: EntryRow["category"] | null = null,
): Promise<EntryOutcome | null> {
  if (!mayEnter(actor.access, actor.id, input, kept)) {
    return "refused";
  }
  const { heldById } = input;
  return heldById === null || (await getUser(tx, heldById)) !== undefined ? null : "unknownPerson";
}

export async function removeReceipt(dataDir: string, fileId: string): Promise<void> {
  await removeFile(dataDir, folder, fileId);
}

export async function openReceipt(
  db: Reader,
  dataDir: string,
  { id, actor }: { id: LedgerEntryId; actor: Actor },
): Promise<{ file: BunFile; receipt: ServedFile } | undefined> {
  const row = await db.orm.LedgerEntry.where({ id }).first();
  if (!row || row.fileId === null || row.fileName === null || row.mimeType === null) {
    return undefined;
  }
  if (actor.access === "paidByMe" && !isOwnEntry(ownershipOf(row), actor.id)) {
    return undefined;
  }
  const file = Bun.file(filePath(dataDir, folder, row.fileId));
  const receipt = { name: row.fileName, mimeType: row.mimeType };
  return (await file.exists()) ? { file, receipt } : undefined;
}
