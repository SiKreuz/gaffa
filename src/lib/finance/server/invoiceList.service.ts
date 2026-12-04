import { and, or } from "@prisma/orm-sqlite/orm-client";
import type { BunFile } from "bun";

import { filePath, invoiceFolder } from "#lib/attachment/server/attachmentStore.js";
import type { ServedFile } from "#lib/attachment/server/fileResponse.js";
import { userIdSchema } from "#lib/ids.js";
import type { InvoiceId, UserId } from "#lib/ids.js";
import { yearStart } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";
import { userNames } from "#lib/user/server/user.service.js";

import type { Invoice, ShareLine } from "../invoice.types";
import { shareScopeOf, toInvoice, toShareLine } from "./invoice.mapper";
import type { InvoiceRow, ShareRow } from "./invoice.mapper";
import { scopesFor } from "./ledgerList.service";
import type { TodoQuery } from "./todo.service";

export type InvoiceActor = { id: UserId; finance: boolean };

const people = (rows: readonly { userId: string }[]) =>
  rows.map((row) => userIdSchema.parse(row.userId));

async function toLines(db: Reader, rows: readonly ShareRow[]): Promise<ShareLine[]> {
  const [names, scopes] = await Promise.all([userNames(db, people(rows)), scopesFor(db, rows)]);
  return rows.flatMap((row) => {
    const scope = shareScopeOf(row, scopes);
    return scope ? [toShareLine(row, names, scope)] : [];
  });
}

function newestShares(db: Reader) {
  return db.orm.Share.where((share) => share.amount.gt(0)).orderBy((share) => share.id.desc());
}

export async function listMyShares(db: Reader, userId: UserId): Promise<ShareLine[]> {
  return toLines(db, await newestShares(db).where({ userId }).all());
}

export async function listUnpaidShares(db: Reader): Promise<ShareLine[]> {
  return toLines(
    db,
    await newestShares(db)
      .where((share) => share.paidAt.isNull())
      .all(),
  );
}

type InvoiceQuery = { userId: UserId } | TodoQuery;

function invoiceRows(db: Reader, query: InvoiceQuery) {
  const newest = db.orm.Invoice.orderBy((invoice) => invoice.createdAt.desc());
  if ("userId" in query) {
    return newest.where({ userId: query.userId }).all();
  }
  return newest
    .where((invoice) => {
      const open = or(
        invoice.filedAt.isNull(),
        invoice.bookedAt.isNull(),
        invoice.settledAt.isNull(),
      );
      if (!query.done) {
        return open;
      }
      const { year } = query;
      const [start, end] = [yearStart(year), yearStart(year + 1)];
      const ofYear = or(
        and(invoice.createdAt.gte(start), invoice.createdAt.lt(end)),
        and(invoice.filedAt.gte(start), invoice.filedAt.lt(end)),
        and(invoice.bookedAt.gte(start), invoice.bookedAt.lt(end)),
        and(invoice.settledAt.gte(start), invoice.settledAt.lt(end)),
      );
      return or(open, ofYear);
    })
    .all();
}

export async function listInvoices(db: Reader, query: InvoiceQuery): Promise<Invoice[]> {
  const rows = await invoiceRows(db, query);
  const shareRows = await db.orm.Share.where((share) =>
    share.invoiceId.in(rows.map((row) => row.id)),
  )
    .orderBy((share) => share.id.asc())
    .all();
  const [lines, names] = await Promise.all([toLines(db, shareRows), userNames(db, people(rows))]);
  return rows.map((row: InvoiceRow) =>
    toInvoice(
      row,
      names,
      lines.filter((line) => line.invoiceId === row.id),
    ),
  );
}

export async function openInvoice(
  db: Reader,
  dataDir: string,
  { id, actor }: { id: InvoiceId; actor: InvoiceActor },
): Promise<{ file: BunFile; served: ServedFile } | undefined> {
  const row = await db.orm.Invoice.where({ id }).first();
  if (!row || (!actor.finance && row.userId !== actor.id)) {
    return undefined;
  }
  const file = Bun.file(filePath(dataDir, invoiceFolder, row.fileId));
  const served = { name: row.fileName, mimeType: row.mimeType };
  return (await file.exists()) ? { file, served } : undefined;
}
