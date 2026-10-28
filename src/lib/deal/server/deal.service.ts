import { positioned, transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { DealInput } from "../deal.schema";
import { toDealRow } from "./deal.mapper";

export async function updateDeal(db: Db, gigId: string, { presaleLinks, ...deal }: DealInput) {
  await transaction(db, async (tx) => {
    await tx.orm.Gig.where({ id: gigId }).update(toDealRow(deal));
    await tx.orm.PresaleLink.where({ gigId }).deleteAll();
    await tx.orm.PresaleLink.createAndCount(positioned({ gigId }, presaleLinks));
  });
}
