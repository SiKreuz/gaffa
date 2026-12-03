import { userIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { invoiceSchema, shareLineSchema } from "../invoice.types";
import type { Invoice, ShareLine, ShareScope } from "../invoice.types";
import { scopeOf } from "./ledger.mapper";
import type { Scopes } from "./ledger.mapper";

export type ShareRow = Scalars<Models.Share>;

export type InvoiceRow = Scalars<Models.Invoice>;

type Names = ReadonlyMap<UserId, string>;

const personOf = (names: Names, id: string) => {
  const userId = userIdSchema.parse(id);
  return { id: userId, name: names.get(userId) ?? "" };
};

export function shareScopeOf(row: ShareRow, scopes: Scopes): ShareScope | undefined {
  const scope = scopeOf(row, scopes);
  return scope?.kind === "band" ? undefined : scope;
}

export function toShareLine(row: ShareRow, names: Names, scope: ShareScope): ShareLine {
  return shareLineSchema.parse({
    id: row.id,
    person: personOf(names, row.userId),
    amount: row.amount,
    scope,
    invoiceId: row.invoiceId,
    paidAt: row.paidAt,
  });
}

export function toInvoice(row: InvoiceRow, names: Names, shares: readonly ShareLine[]): Invoice {
  return invoiceSchema.parse({
    id: row.id,
    person: personOf(names, row.userId),
    createdAt: row.createdAt,
    file: { name: row.fileName, mimeType: row.mimeType, size: row.size },
    filedAt: row.filedAt,
    bookedAt: row.bookedAt,
    settledAt: row.settledAt,
    shares: shares.map(({ id, amount, scope }) => ({ id, amount, scope })),
  });
}
