import { releaseGuest } from "#lib/hospitality/server/hospitality.service.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { releasePassenger } from "#lib/travel/server/seat.service.js";
import { isCrew } from "#lib/user/server/user.service.js";

import { defaultBackline } from "../tech";
import { houseEngineer } from "../tech.schema";
import type { BacklineItemInput, TechInput } from "../tech.schema";
import { toTechRow } from "./tech.mapper";

async function replaceBackline(tx: Tx, gigId: string, items: BacklineItemInput[]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(positioned({ gigId }, items));
}

async function currentEngineer(tx: Tx, gigId: string): Promise<string | null> {
  const gig = await tx.orm.Gig.where({ id: gigId }).select("soundEngineerId").first();
  return gig?.soundEngineerId ?? null;
}

function knownEngineer(tx: Tx, choice: string, current: string | null): Promise<boolean> {
  if (choice === "" || choice === houseEngineer || choice === current) {
    return Promise.resolve(true);
  }
  return isCrew(tx, choice);
}

export async function handOverEngineer(tx: Tx, fromId: string, toId: string | null): Promise<void> {
  await tx.orm.Gig.where({ soundEngineerId: fromId }).updateAll({ soundEngineerId: toId });
}

export async function addDefaultBackline(tx: Tx, gigId: string) {
  await replaceBackline(tx, gigId, defaultBackline);
}

export function updateTech(
  db: Db,
  gigId: string,
  { backline, ...tech }: TechInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const former = await currentEngineer(tx, gigId);
    if (!(await knownEngineer(tx, tech.soundEngineer, former))) {
      return false;
    }
    const gig = await tx.orm.Gig.where({ id: gigId }).update(toTechRow(tech));
    if (gig === null) {
      return false;
    }
    if (former !== null && former !== gig.soundEngineerId) {
      await releaseGuest(tx, gigId, former);
      await releasePassenger(tx, gigId, former);
    }
    await replaceBackline(tx, gigId, backline);
    return true;
  });
}
