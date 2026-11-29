import { hasGig } from "#lib/gig/server/gig.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { insertCrewWithoutAccount } from "#lib/user/server/user.service.js";
import type { CrewInput } from "#lib/user/user.schema.js";

export function createEngineer(
  db: Db,
  gigId: GigId,
  input: CrewInput,
): Promise<UserId | undefined> {
  return transaction(db, async (tx) =>
    (await hasGig(tx, gigId)) ? insertCrewWithoutAccount(tx, input) : undefined,
  );
}
