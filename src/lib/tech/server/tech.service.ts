import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { defaultBackline } from "../tech";
import type { BacklineItemInput, TechInput } from "../tech.schema";
import { toTechRow } from "./tech.mapper";

async function replaceBackline(tx: Tx, gigId: string, items: BacklineItemInput[]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(positioned({ gigId }, items));
}

export async function addDefaultBackline(tx: Tx, gigId: string) {
  await replaceBackline(tx, gigId, defaultBackline);
}

export function updateTech(
  db: Db,
  gigId: string,
  { backline, ...tech }: TechInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).update(toTechRow(tech));
    if (gig === null) {
      return false;
    }
    await replaceBackline(tx, gigId, backline);
    return true;
  });
}
