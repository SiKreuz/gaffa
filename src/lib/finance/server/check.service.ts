import type { InvoiceId, LedgerEntryId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { applies, stampOf } from "../checks";
import type { CheckKind } from "../checks";
import type { CheckInput } from "../finance.schema";
import { ownershipOf } from "./ledger.mapper";

function stampColumns(check: CheckKind, at: Temporal.Instant | null, by: UserId | null) {
  if (check === "filed") {
    return { filedAt: at, filedById: by };
  }
  return check === "booked" ? { bookedAt: at, bookedById: by } : { settledAt: at, settledById: by };
}

type Change = { check: CheckKind; on: boolean; at: Temporal.Instant; by: UserId };

const entryIds = (items: CheckInput["items"]): LedgerEntryId[] =>
  items.flatMap((item) => (item.kind === "entry" ? [item.id] : []));

const invoiceIds = (items: CheckInput["items"]): InvoiceId[] =>
  items.flatMap((item) => (item.kind === "invoice" ? [item.id] : []));

async function checkEntries(tx: Tx, ids: readonly LedgerEntryId[], { check, on, at, by }: Change) {
  const rows = await tx.orm.LedgerEntry.where((entry) => entry.id.in([...ids])).all();
  const targets = rows
    .filter((row) => {
      const entry = ownershipOf(row);
      return applies(entry, check) && (!on || stampOf(entry, check) === null);
    })
    .map((row) => row.id);
  const columns = on ? stampColumns(check, at, by) : stampColumns(check, null, null);
  await tx.orm.LedgerEntry.where((entry) => entry.id.in(targets)).updateAll(columns);
}

async function checkInvoices(tx: Tx, ids: readonly InvoiceId[], { check, on, at, by }: Change) {
  const rows = await tx.orm.Invoice.where((invoice) => invoice.id.in([...ids])).all();
  const targets = rows.filter((row) => !on || stampOf(row, check) === null).map((row) => row.id);
  const columns = on ? stampColumns(check, at, by) : stampColumns(check, null, null);
  await tx.orm.Invoice.where((invoice) => invoice.id.in(targets)).updateAll(columns);
  if (check === "settled") {
    await tx.orm.Share.where((share) => share.invoiceId.in(targets)).updateAll(
      on ? { paidAt: at, paidById: by } : { paidAt: null, paidById: null },
    );
  }
}

export async function setChecks(
  db: Db,
  { items, check, on }: CheckInput,
  by: UserId,
): Promise<void> {
  const change = { check, on, at: now(), by };
  await transaction(db, async (tx) => {
    await checkEntries(tx, entryIds(items), change);
    await checkInvoices(tx, invoiceIds(items), change);
  });
}
