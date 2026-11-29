import { hasAct } from "#lib/act/server/act.service.js";
import { supportActIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import type { SupportActInput } from "../gig.schema";
import { toSupportActRow } from "./gig.mapper";
import { hasGig } from "./gig.service";

async function allActsExist(tx: Tx, acts: SupportActInput[]): Promise<boolean> {
  const found = await Promise.all(
    [...new Set(acts.map((act) => act.actId))].map((id) => hasAct(tx, id)),
  );
  return found.every(Boolean);
}

export function updateLineup(
  db: Db,
  gigId: GigId,
  acts: SupportActInput[],
): Promise<boolean | "unknownAct"> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    if (!(await allActsExist(tx, acts))) {
      return "unknownAct";
    }
    await tx.orm.SupportAct.where({ gigId }).deleteAll();
    await tx.orm.SupportAct.createAndCount(
      positioned(
        supportActIdSchema,
        { gigId },
        acts.map((act) => toSupportActRow(act)),
      ),
    );
    return true;
  });
}
