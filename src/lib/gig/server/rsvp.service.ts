import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { RsvpInput } from "../rsvp.schema";
import { hasGig } from "./gig.service";

type Rsvp = RsvpInput & { gigId: string; userId: string };

export function answerGig(db: Db, { gigId, userId, answer }: Rsvp): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    await tx.orm.GigRsvp.where({ gigId, userId }).delete();
    await tx.orm.GigRsvp.create({ gigId, userId, answer, answeredAt: new Date() });
    return true;
  });
}
