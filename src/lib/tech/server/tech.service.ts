import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { isCrew } from "#lib/user/server/user.service.js";

import { defaultBackline } from "../tech";
import { houseEngineer } from "../tech.schema";
import type { BacklineItemInput, TechInput } from "../tech.schema";
import { toTechRow } from "./tech.mapper";

async function replaceBackline(tx: Tx, gigId: string, items: BacklineItemInput[]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(positioned({ gigId }, items));
}

async function knownEngineer(tx: Tx, gigId: string, choice: string): Promise<boolean> {
  if (choice === "" || choice === houseEngineer) {
    return true;
  }
  const current = await tx.orm.Gig.where({ id: gigId }).select("soundEngineerId").first();
  return current?.soundEngineerId === choice || isCrew(tx, choice);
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
    if (!(await knownEngineer(tx, gigId, tech.soundEngineer))) {
      return false;
    }
    const gig = await tx.orm.Gig.where({ id: gigId }).update(toTechRow(tech));
    if (gig === null) {
      return false;
    }
    await replaceBackline(tx, gigId, backline);
    return true;
  });
}
