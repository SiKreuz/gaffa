import { toContactSummary } from "#lib/contact/server/contact.mapper.js";
import { actIdSchema } from "#lib/ids.js";
import type { ActId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName, findByName } from "#lib/sort.js";

import type { ActInput } from "../act.schema";
import type { ActDetail, ActRef, ActSummary } from "../act.types";
import { toActDetail, toActSummary } from "./act.mapper";

type NameTaken = "nameTaken";

async function nameTaken(tx: Tx, name: string, ownId?: ActId): Promise<boolean> {
  const existing = await findActByName(tx, name);
  return existing !== undefined && existing.id !== ownId;
}

export function createAct(db: Db, input: ActInput): Promise<ActId | undefined> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input.name)) {
      return;
    }
    const id = newId(actIdSchema);
    await tx.orm.Act.create({ id, ...input });
    return id;
  });
}

async function listActNames(db: Reader): Promise<ActRef[]> {
  const acts = await db.orm.Act.select("id", "name").all();
  return acts.map(({ id, name }) => ({ id: actIdSchema.parse(id), name }));
}

async function findActByName(db: Reader, name: string): Promise<ActRef | undefined> {
  // SQLite cannot compare with German collation (case and accents), so the match runs in JS.
  return findByName(await listActNames(db), name);
}

export async function actName(db: Reader, id: ActId): Promise<string | undefined> {
  const act = await db.orm.Act.where({ id }).select("name").first();
  return act?.name;
}

export async function hasAct(tx: Tx, id: ActId): Promise<boolean> {
  return (await tx.orm.Act.where({ id }).select("id").first()) !== null;
}

export function updateAct(db: Db, id: ActId, input: ActInput): Promise<boolean | NameTaken> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input.name, id)) {
      return "nameTaken";
    }
    return (await tx.orm.Act.where({ id }).updateFirst(input)) !== null;
  });
}

export async function deleteAct(db: Db, id: ActId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Act.where({ id }).deleteFirst());
}

export async function listActs(db: Reader): Promise<ActSummary[]> {
  const rows = await db.orm.Act.select("id", "name", "city").all();
  return rows.map((row) => toActSummary(row)).toSorted(byName);
}

export async function getAct(db: Reader, id: ActId): Promise<ActDetail | undefined> {
  const act = await db.orm.Act.where({ id })
    .include("contacts", (link) =>
      link.include("contact", (contact) =>
        contact
          .include("venues", (assigned) => assigned.select("venueId"))
          .include("acts", (assigned) => assigned.select("actId"))
          .include("festivals", (assigned) => assigned.select("festivalId")),
      ),
    )
    .include("gigs", (gig) => gig.include("venue"))
    .include("supportActs", (slot) => slot.include("gig", (gig) => gig.include("venue")))
    .first();
  if (!act) {
    return;
  }
  const { contacts, gigs, supportActs, ...row } = act;
  return toActDetail(row, {
    contacts: contacts
      .flatMap(({ contact }) => (contact ? [toContactSummary(contact)] : []))
      .toSorted(byName),
    headlined: gigs,
    supported: [
      ...new Map(
        supportActs.flatMap((slot) => (slot.gig ? [[slot.gig.id, slot.gig] as const] : [])),
      ).values(),
    ],
  });
}
