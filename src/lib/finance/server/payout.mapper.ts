import { userIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { entryItemSchema, shareItemSchema } from "../finance.types";
import type { EntryItem, EntryScope, ShareItem } from "../finance.types";
import type { EntryRow } from "./ledger.mapper";

export type ShareRow = Scalars<Models.Share>;

type Names = ReadonlyMap<UserId, string>;

const nameOf = (names: Names, id: string | null) =>
  id === null ? null : (names.get(userIdSchema.parse(id)) ?? "");

const personOf = (names: Names, id: string) => ({ id, name: nameOf(names, id) });

export function toShareItem(row: ShareRow, names: Names, scope: EntryScope): ShareItem {
  return shareItemSchema.parse({
    kind: "share",
    id: row.id,
    person: personOf(names, row.userId),
    amount: row.amount,
    scope,
    paidAt: row.paidAt,
    paidBy: nameOf(names, row.paidById),
  });
}

export function toEntryItem(
  row: EntryRow & { heldById: string },
  names: Names,
  scope: EntryScope,
): EntryItem {
  return entryItemSchema.parse({
    kind: "entry",
    id: row.id,
    direction: row.direction,
    category: row.category,
    note: row.note,
    person: personOf(names, row.heldById),
    amount: row.amount,
    scope,
    paidAt: row.settledAt,
    paidBy: nameOf(names, row.settledById),
  });
}
