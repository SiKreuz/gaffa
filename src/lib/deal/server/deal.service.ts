import { positioned, transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { DealInput } from "../deal.schema";
import { toDealRow } from "./deal.mapper";

export function updateDeal(
  db: Db,
  gigId: string,
  { presaleLinks, ...deal }: DealInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).update(toDealRow(deal));
    if (gig === null) return false;
    await tx.orm.PresaleLink.where({ gigId }).deleteAll();
    await tx.orm.PresaleLink.createAndCount(positioned({ gigId }, presaleLinks));
    return true;
  });
}
