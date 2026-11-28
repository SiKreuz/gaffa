import { toContactSummary } from "#lib/contact/server/contact.mapper.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName, findByName } from "#lib/sort.js";

import type { ActInput } from "../act.schema";
import type { ActDetail, ActRef, ActSummary } from "../act.types";
import { toActDetail, toActSummary } from "./act.mapper";

type NameTaken = "nameTaken";

async function nameTaken(tx: Tx, name: string, ownId?: string): Promise<boolean> {
  const existing = await findActByName(tx, name);
  return existing !== undefined && existing.id !== ownId;
}

export function createAct(db: Db, input: ActInput): Promise<string | undefined> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input.name)) {
      return;
    }
    const id = newId();
    await tx.orm.Act.create({ id, ...input });
    return id;
  });
}

export async function listActNames(db: Reader): Promise<ActRef[]> {
  const acts = await db.orm.Act.select("id", "name").all();
  return acts;
}

async function findActByName(db: Reader, name: string): Promise<ActRef | undefined> {
  // SQLite cannot compare with German collation (case and accents), so the match runs in JS.
  return findByName(await listActNames(db), name);
}

export async function actName(db: Reader, id: string): Promise<string | undefined> {
  const act = await db.orm.Act.where({ id }).select("name").first();
  return act?.name;
}

export async function hasAct(tx: Tx, id: string): Promise<boolean> {
  return (await tx.orm.Act.where({ id }).select("id").first()) !== null;
}

export function updateAct(db: Db, id: string, input: ActInput): Promise<boolean | NameTaken> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input.name, id)) {
      return "nameTaken";
    }
    return (await tx.orm.Act.where({ id }).update(input)) !== null;
  });
}

export async function deleteAct(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Act.where({ id }).delete());
}

export async function listActs(db: Reader): Promise<ActSummary[]> {
  const rows = await db.orm.Act.select("id", "name", "city").all();
  return rows.map((row) => toActSummary(row)).toSorted(byName);
}

export async function getAct(db: Reader, id: string): Promise<ActDetail | undefined> {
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
