import { presaleLinkIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { paymentStatus, usedDeal } from "../deal";
import type { DealInput } from "../deal.schema";
import type { GigDeal } from "../deal.types";

export async function setInvoiceStatus(
  tx: Tx,
  gigId: GigId,
  invoiceStatus: GigDeal["invoiceStatus"],
) {
  await tx.orm.Gig.where({ id: gigId }).updateFirst({ invoiceStatus });
}

export async function setGemaReported(tx: Tx, gigId: GigId, gemaReported: boolean) {
  await tx.orm.Gig.where({ id: gigId }).updateFirst({ gemaReported });
}

export async function copyPresaleLinks(tx: Tx, from: GigId, to: GigId) {
  const links = await tx.orm.PresaleLink.where({ gigId: from })
    .select("label", "url", "position")
    .all();
  if (links.length > 0) {
    await tx.orm.PresaleLink.createAndCount(positioned(presaleLinkIdSchema, { gigId: to }, links));
  }
}

export function updateDeal(db: Db, gigId: GigId, input: DealInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    const current = await tx.orm.Gig.where({ id: gigId })
      .select("dealType", "invoiceStatus")
      .first();
    if (current === null) {
      return false;
    }
    const { presaleLinks, ...deal } = usedDeal(input);
    const invoiceStatus = paymentStatus(current.dealType, deal.dealType, current.invoiceStatus);
    await tx.orm.Gig.where({ id: gigId }).updateFirst({ ...deal, invoiceStatus });
    await tx.orm.PresaleLink.where({ gigId }).deleteAll();
    await tx.orm.PresaleLink.createAndCount(
      positioned(presaleLinkIdSchema, { gigId }, presaleLinks),
    );
    return true;
  });
}
