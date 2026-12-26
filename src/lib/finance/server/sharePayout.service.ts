import type { ShareId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { SettleScope } from "./settle.service";

export type TakeBackOutcome = "takenBack" | "notFound" | "shareOnInvoice";

export function takeBackPayout(
  db: Db,
  scope: SettleScope,
  shareId: ShareId,
): Promise<TakeBackOutcome> {
  const owner = scope.gigId === undefined ? { tourId: scope.tourId } : { gigId: scope.gigId };
  return transaction(db, async (tx) => {
    const share = await tx.orm.Share.where({ id: shareId, ...owner })
      .select("invoiceId")
      .first();
    if (share === null) {
      return "notFound";
    }
    if (share.invoiceId !== null) {
      return "shareOnInvoice";
    }
    await tx.orm.Share.where({ id: shareId }).updateFirst({ paidAt: null, paidById: null });
    return "takenBack";
  });
}
