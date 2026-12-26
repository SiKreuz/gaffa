import { invoiceFolder, removeFile, saveFile } from "#lib/attachment/server/attachmentStore.js";
import { fileIdSchema, invoiceIdSchema } from "#lib/ids.js";
import type { FileId, InvoiceId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { getUser } from "#lib/user/server/user.service.js";

import { mayWithdraw } from "../invoice";
import type { InvoiceInput } from "../invoice.schema";
import type { InvoiceActor } from "./invoiceList.service";
import { toReceiptColumns } from "./ledger.mapper";

export type UploadOutcome = "saved" | "refused" | "unknownPerson" | "sharesTaken";

export type WithdrawOutcome = "withdrawn" | "checked";

type Upload = { input: InvoiceInput; actor: InvoiceActor; fileId: FileId };

async function writeInvoice(tx: Tx, { input, actor, fileId }: Upload): Promise<UploadOutcome> {
  const userId = input.userId ?? actor.id;
  if ((await getUser(tx, userId)) === undefined) {
    return "unknownPerson";
  }
  const shareIds = [...new Set(input.shares)];
  const open = await tx.orm.Share.where((share) => share.id.in(shareIds))
    .where({ userId })
    .where((share) => share.paidAt.isNull())
    .where((share) => share.invoiceId.isNull())
    .where((share) => share.amount.gt(0))
    .select("id")
    .all();
  if (open.length !== shareIds.length) {
    return "sharesTaken";
  }
  const id = newId(invoiceIdSchema);
  await tx.orm.Invoice.create({
    id,
    userId,
    createdById: actor.id,
    ...toReceiptColumns(fileId, input.file),
  });
  await tx.orm.Share.where((share) => share.id.in(shareIds)).updateAll({ invoiceId: id });
  return "saved";
}

export async function uploadInvoice(
  db: Db,
  dataDir: string,
  { input, actor }: { input: InvoiceInput; actor: InvoiceActor },
): Promise<UploadOutcome> {
  if (input.userId !== null && input.userId !== actor.id && !actor.finance) {
    return "refused";
  }
  const fileId = newId(fileIdSchema);
  await saveFile(dataDir, invoiceFolder, fileId, input.file);
  let outcome: UploadOutcome;
  try {
    outcome = await transaction(db, (tx) => writeInvoice(tx, { input, actor, fileId }));
  } catch (error) {
    await removeFile(dataDir, invoiceFolder, fileId);
    throw error;
  }
  if (outcome !== "saved") {
    await removeFile(dataDir, invoiceFolder, fileId);
  }
  return outcome;
}

export async function withdrawInvoice(
  db: Db,
  dataDir: string,
  { id, actor }: { id: InvoiceId; actor: InvoiceActor },
): Promise<WithdrawOutcome> {
  const result = await transaction(db, async (tx) => {
    const row = await tx.orm.Invoice.where({ id }).first();
    if (row === null || (!actor.finance && row.userId !== actor.id)) {
      return { outcome: "withdrawn" as const, fileId: null };
    }
    if (!mayWithdraw(row)) {
      return { outcome: "checked" as const, fileId: null };
    }
    await tx.orm.Share.where({ invoiceId: id }).updateAll({ invoiceId: null });
    await tx.orm.Invoice.where({ id }).deleteFirst();
    return { outcome: "withdrawn" as const, fileId: row.fileId };
  });
  if (result.fileId !== null) {
    await removeFile(dataDir, invoiceFolder, result.fileId);
  }
  return result.outcome;
}
