import { findOrInsertAct } from "#lib/act/server/act.service.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { SupportActInput } from "../gig.schema";
import { toSupportActRow } from "./gig.mapper";
import { hasGig } from "./gig.service";

export function updateLineup(db: Db, gigId: string, acts: SupportActInput[]): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    await tx.orm.SupportAct.where({ gigId }).deleteAll();
    const rows = [];
    for (const act of acts) {
      // oxlint-disable-next-line no-await-in-loop -- a new act must exist before the next row looks it up by name
      rows.push(toSupportActRow(act, (await findOrInsertAct(tx, act.name)).id));
    }
    await tx.orm.SupportAct.createAndCount(positioned({ gigId }, rows));
    return true;
  });
}
