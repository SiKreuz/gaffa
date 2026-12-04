import { userIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import { toDate, toNullableDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { settlementSchema } from "../finance.types";
import type { Settlement } from "../finance.types";

type Stamp = { settledAt: Temporal.Instant; settledById: string | null; bandCut: number | null };

type ShareRow = Pick<Scalars<Models.Share>, "id" | "userId" | "amount" | "paidAt" | "invoiceId">;

export function toSettlement(
  stamp: Stamp,
  shares: readonly ShareRow[],
  names: ReadonlyMap<UserId, string>,
): Settlement {
  const nameOf = (id: string | null) =>
    id === null ? null : (names.get(userIdSchema.parse(id)) ?? null);
  return settlementSchema.parse({
    at: toDate(stamp.settledAt),
    by: nameOf(stamp.settledById),
    bandCut: stamp.bandCut ?? 0,
    shares: shares.map((share) => ({
      id: share.id,
      person: { id: share.userId, name: nameOf(share.userId) ?? "" },
      amount: share.amount,
      paidAt: toNullableDate(share.paidAt),
      invoiced: share.invoiceId !== null,
    })),
  });
}
