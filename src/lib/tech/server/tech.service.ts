import { releaseGuest } from "#lib/hospitality/server/hospitality.service.js";
import { backlineItemIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { releasePassenger } from "#lib/travel/server/seat.service.js";
import { isCrew } from "#lib/user/server/user.service.js";

import { defaultBackline } from "../tech";
import { houseEngineer } from "../tech.schema";
import type { BacklineItemInput, TechInput } from "../tech.schema";
import { toTechRow } from "./tech.mapper";

async function replaceBackline(tx: Tx, gigId: GigId, items: BacklineItemInput[]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(positioned(backlineItemIdSchema, { gigId }, items));
}

async function currentEngineer(tx: Tx, gigId: GigId): Promise<UserId | null> {
  const gig = await tx.orm.Gig.where({ id: gigId }).select("soundEngineerId").first();
  return userIdSchema.nullable().parse(gig?.soundEngineerId ?? null);
}

function knownEngineer(
  tx: Tx,
  choice: TechInput["soundEngineer"],
  current: UserId | null,
): Promise<boolean> {
  if (choice === "" || choice === houseEngineer || choice === current) {
    return Promise.resolve(true);
  }
  return isCrew(tx, choice);
}

export async function handOverEngineer(tx: Tx, fromId: UserId, toId: UserId): Promise<void> {
  await tx.orm.Gig.where({ soundEngineerId: fromId }).updateAll({ soundEngineerId: toId });
}

export async function releaseEngineer(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.Gig.where({ soundEngineerId: userId })
    .where((gig) => gig.id.in([...gigIds]))
    .updateAll({ soundEngineerId: null, engineerShare: null });
}

export async function addDefaultBackline(tx: Tx, gigId: GigId) {
  await replaceBackline(tx, gigId, defaultBackline);
}

export function updateTech(
  db: Db,
  gigId: GigId,
  { backline, ...tech }: TechInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const former = await currentEngineer(tx, gigId);
    if (!(await knownEngineer(tx, tech.soundEngineer, former))) {
      return false;
    }
    const gig = await tx.orm.Gig.where({ id: gigId }).updateFirst(toTechRow(tech));
    if (gig === null) {
      return false;
    }
    if (former !== gig.soundEngineerId) {
      await tx.orm.Gig.where({ id: gigId }).updateFirst({ engineerShare: null });
    }
    if (former !== null && former !== gig.soundEngineerId) {
      await releaseGuest(tx, [gigId], former);
      await releasePassenger(tx, [gigId], former);
    }
    await replaceBackline(tx, gigId, backline);
    return true;
  });
}
