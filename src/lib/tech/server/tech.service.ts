import { releaseGuest } from "#lib/hospitality/server/hospitality.service.js";
import { backlineItemIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { releasePassenger } from "#lib/travel/server/seat.service.js";
import { isCrew } from "#lib/user/server/user.service.js";

import { defaultBackline } from "../tech";
import type { BacklineItemInput, TechInput } from "../tech.schema";
import { chosenEngineers, toTechRow } from "./tech.mapper";

async function replaceBackline(tx: Tx, gigId: GigId, items: BacklineItemInput[]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(positioned(backlineItemIdSchema, { gigId }, items));
}

async function assignedEngineers(tx: Tx, gigId: GigId): Promise<UserId[]> {
  const rows = await tx.orm.GigEngineer.where({ gigId }).select("userId").all();
  return rows.map((row) => userIdSchema.parse(row.userId));
}

async function allCrew(tx: Tx, ids: readonly UserId[]): Promise<boolean> {
  const crew = await Promise.all(ids.map((id) => isCrew(tx, id)));
  return crew.every(Boolean);
}

async function unassignEngineer(tx: Tx, gigId: GigId, userId: UserId) {
  await releaseEngineer(tx, [gigId], userId);
  await releaseGuest(tx, [gigId], userId);
  await releasePassenger(tx, [gigId], userId);
}

export async function handOverEngineer(tx: Tx, fromId: UserId, toId: UserId): Promise<void> {
  const handedOver = await tx.orm.GigEngineer.where({ userId: fromId }).all();
  const own = await tx.orm.GigEngineer.where({ userId: toId }).all();
  const ownShares = new Map(own.map((row) => [row.gigId, row.share]));
  const gigIds = handedOver.map((row) => row.gigId);
  await tx.orm.GigEngineer.where((row) => row.userId.in([fromId, toId]))
    .where((row) => row.gigId.in(gigIds))
    .deleteAll();
  await tx.orm.GigEngineer.createAndCount(
    handedOver.map(({ gigId, share }) => ({
      gigId,
      userId: toId,
      share: ownShares.get(gigId) ?? share,
    })),
  );
}

export async function releaseEngineer(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.GigEngineer.where({ userId })
    .where((row) => row.gigId.in([...gigIds]))
    .deleteAll();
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
    const assigned = await assignedEngineers(tx, gigId);
    const chosen = chosenEngineers(tech.soundEngineer);
    const added = chosen.filter((id) => !assigned.includes(id));
    if (!(await allCrew(tx, added))) {
      return false;
    }
    const gig = await tx.orm.Gig.where({ id: gigId }).updateFirst(toTechRow(tech));
    if (gig === null) {
      return false;
    }
    const removed = assigned.filter((id) => !chosen.includes(id));
    await Promise.all(removed.map((id) => unassignEngineer(tx, gigId, id)));
    await tx.orm.GigEngineer.createAndCount(added.map((userId) => ({ gigId, userId })));
    await replaceBackline(tx, gigId, backline);
    return true;
  });
}
