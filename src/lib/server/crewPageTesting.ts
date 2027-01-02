import { assert } from "vitest";

import type { CrewSettlement } from "#lib/finance/crewSettlement.types.js";
import { getCrewSettlement } from "#lib/finance/server/crewSettlement.service.js";
import type { CrewGig } from "#lib/gig/crewGig.types.js";
import { toCrewGig } from "#lib/gig/server/crewGig.mapper.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { Db } from "./db";

async function crewPageOf(db: Db, id: GigId) {
  const [gig, settings, members] = [
    await getGig(db, id),
    await getSettings(db),
    await listMembers(db),
  ];
  assert(gig);
  return { gig, settings, members };
}

export async function crewGigOf(db: Db, id: GigId): Promise<CrewGig> {
  const { gig, settings } = await crewPageOf(db, id);
  return toCrewGig(gig, settings);
}

export async function crewSettlementOf(
  db: Db,
  id: GigId,
  userId: UserId,
  today: Temporal.PlainDate,
): Promise<CrewSettlement> {
  return getCrewSettlement(db, await crewPageOf(db, id), userId, today);
}
