import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { paymentStatus, usedDeal } from "../deal";
import type { DealInput } from "../deal.schema";
import type { GigDeal } from "../deal.types";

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

export function updateDeal(db: Db, gigId: string, input: DealInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    const current = await tx.orm.Gig.where({ id: gigId })
      .select("dealType", "invoiceStatus")
      .first();
    if (current === null) {
      return false;
    }
    const { presaleLinks, ...deal } = usedDeal(input);
    const invoiceStatus = paymentStatus(current.dealType, deal.dealType, current.invoiceStatus);
    await tx.orm.Gig.where({ id: gigId }).update({ ...deal, invoiceStatus });
    await tx.orm.PresaleLink.where({ gigId }).deleteAll();
    await tx.orm.PresaleLink.createAndCount(positioned({ gigId }, presaleLinks));
    return true;
  });
}
