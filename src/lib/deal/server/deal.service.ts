import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import type { DealInput } from "../deal.schema";
import type { GigDeal } from "../deal.types";
import { toDealRow } from "./deal.mapper";

export async function setInvoiceStatus(
  tx: Tx,
  gigId: string,
  invoiceStatus: GigDeal["invoiceStatus"],
) {
  await tx.orm.Gig.where({ id: gigId }).update({ invoiceStatus });
}

export async function setGemaReported(tx: Tx, gigId: string, gemaReported: boolean) {
  await tx.orm.Gig.where({ id: gigId }).update({ gemaReported: gemaReported ? 1 : 0 });
}

export function updateDeal(
  db: Db,
  gigId: string,
  { presaleLinks, ...deal }: DealInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).update(toDealRow(deal));
    if (gig === null) {
      return false;
    }
    await tx.orm.PresaleLink.where({ gigId }).deleteAll();
    await tx.orm.PresaleLink.createAndCount(positioned({ gigId }, presaleLinks));
    return true;
  });
}
