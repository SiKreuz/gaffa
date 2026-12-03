import type { UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { applies, stampOf } from "../checks";
import type { CheckKind } from "../checks";
import type { CheckInput } from "../finance.schema";
import { ownershipOf } from "./ledger.mapper";

function stampColumns(check: CheckKind, at: Date | null, by: UserId | null) {
  if (check === "filed") {
    return { filedAt: at, filedById: by };
  }
  return check === "booked" ? { bookedAt: at, bookedById: by } : { settledAt: at, settledById: by };
}

export async function setChecks(
  db: Db,
  { items, check, on }: CheckInput,
  by: UserId,
): Promise<void> {
  const ids = items.map((item) => item.id);
  await transaction(db, async (tx) => {
    const rows = await tx.orm.LedgerEntry.where((entry) => entry.id.in(ids)).all();
    const targets = rows
      .filter((row) => {
        const entry = ownershipOf(row);
        return applies(entry, check) && (!on || stampOf(entry, check) === null);
      })
      .map((row) => row.id);
    const columns = on ? stampColumns(check, new Date(), by) : stampColumns(check, null, null);
    await tx.orm.LedgerEntry.where((entry) => entry.id.in(targets)).updateAll(columns);
  });
}
