import type { GigStatus } from "#lib/enums.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { canCancel, canChange, isClosed, reopenedStatus } from "../status";

export type StatusChangeResult = "changed" | "notFound" | "notAllowed";

type StatusChange = { id: string; to: GigStatus; userId: string; reason: string; today: string };

function closureOf({ to, userId, reason }: Omit<StatusChange, "id" | "today">) {
  if (!isClosed(to)) {
    return { closedAt: null, closedById: null, closeReason: null };
  }
  return { closedAt: new Date(), closedById: userId, closeReason: reason === "" ? null : reason };
}

async function currentStatus(tx: Tx, id: string): Promise<GigStatus | undefined> {
  return (await tx.orm.Gig.where({ id }).select("status").first())?.status;
}

export function changeStatus(db: Db, change: StatusChange): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: change.id }).select("status", "date").first();
    if (gig === null) {
      return "notFound";
    }
    const allowed =
      change.to === "cancelled" ? canCancel(gig, change.today) : canChange(gig.status, change.to);
    if (!allowed) {
      return "notAllowed";
    }
    await tx.orm.Gig.where({ id: change.id }).update({ status: change.to, ...closureOf(change) });
    return "changed";
  });
}

export function reopenGig(db: Db, id: string): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const from = await currentStatus(tx, id);
    if (from === undefined) {
      return "notFound";
    }
    const to = reopenedStatus(from);
    if (to === undefined) {
      return "notAllowed";
    }
    await tx.orm.Gig.where({ id }).update({
      status: to,
      closedAt: null,
      closedById: null,
      closeReason: null,
    });
    return "changed";
  });
}
