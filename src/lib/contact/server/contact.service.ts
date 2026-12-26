import { hasAct } from "#lib/act/server/act.service.js";
import { hasFestival } from "#lib/festival/server/festival.service.js";
import { contactIdSchema } from "#lib/ids.js";
import type { ContactId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import type { ContactInput } from "../contact.schema";
import type {
  Contact,
  ContactDetail,
  ContactListItem,
  ContactOwner,
  ContactSummary,
} from "../contact.types";
import {
  toContact,
  toContactDetail,
  toContactListItem,
  toContactRow,
  toContactSummary,
} from "./contact.mapper";

type Assignment = { owner: ContactOwner; contactId: ContactId };

function ownerExists(tx: Tx, { kind, id }: ContactOwner): Promise<boolean> {
  switch (kind) {
    case "act": {
      return hasAct(tx, id);
    }
    case "festival": {
      return hasFestival(tx, id);
    }
    case "venue": {
      return hasVenue(tx, id);
    }
  }
}

async function assign(tx: Tx, { owner, contactId }: Assignment): Promise<void> {
  await unassign(tx, { owner, contactId });
  switch (owner.kind) {
    case "act": {
      await tx.orm.ActContact.create({ actId: owner.id, contactId });
      return;
    }
    case "festival": {
      await tx.orm.FestivalContact.create({ festivalId: owner.id, contactId });
      return;
    }
    case "venue": {
      await tx.orm.VenueContact.create({ venueId: owner.id, contactId });
    }
  }
}

async function unassign(tx: Tx, { owner, contactId }: Assignment): Promise<void> {
  switch (owner.kind) {
    case "act": {
      await tx.orm.ActContact.where({ actId: owner.id, contactId }).deleteAll();
      return;
    }
    case "festival": {
      await tx.orm.FestivalContact.where({ festivalId: owner.id, contactId }).deleteAll();
      return;
    }
    case "venue": {
      await tx.orm.VenueContact.where({ venueId: owner.id, contactId }).deleteAll();
    }
  }
}

export function createContact(db: Db, input: ContactInput): Promise<ContactId> {
  return transaction(db, async (tx) => {
    const id = newId(contactIdSchema);
    await tx.orm.Contact.create({ id, ...toContactRow(input) });
    return id;
  });
}

export function createAssignedContact(
  db: Db,
  input: ContactInput,
  owner: ContactOwner,
): Promise<ContactId | undefined> {
  return transaction(db, async (tx) => {
    if (!(await ownerExists(tx, owner))) {
      return;
    }
    const id = newId(contactIdSchema);
    await tx.orm.Contact.create({ id, ...toContactRow(input) });
    await assign(tx, { owner, contactId: id });
    return id;
  });
}

export function updateContact(db: Db, id: ContactId, input: ContactInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    const row = await tx.orm.Contact.where({ id }).updateFirst(toContactRow(input));
    return row !== null;
  });
}

export async function deleteContact(db: Db, id: ContactId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Contact.where({ id }).deleteFirst());
}

export function assignContact(db: Db, assignment: Assignment): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (
      !(await hasContact(tx, assignment.contactId)) ||
      !(await ownerExists(tx, assignment.owner))
    ) {
      return false;
    }
    await assign(tx, assignment);
    return true;
  });
}

export async function unassignContact(db: Db, assignment: Assignment): Promise<void> {
  await transaction(db, (tx) => unassign(tx, assignment));
}

export async function hasContact(db: Reader, id: ContactId): Promise<boolean> {
  return (await db.orm.Contact.where({ id }).select("id").first()) !== null;
}

function assignedRows(db: Reader, { kind, id }: ContactOwner) {
  switch (kind) {
    case "act": {
      return db.orm.ActContact.where({ actId: id }).select("contactId").all();
    }
    case "festival": {
      return db.orm.FestivalContact.where({ festivalId: id }).select("contactId").all();
    }
    case "venue": {
      return db.orm.VenueContact.where({ venueId: id }).select("contactId").all();
    }
  }
}

async function assignedIds(db: Reader, owner: ContactOwner): Promise<ContactId[]> {
  const rows = await assignedRows(db, owner);
  return rows.map((row) => contactIdSchema.parse(row.contactId));
}

function withAssignments(db: Reader) {
  return db.orm.Contact.select("id", "name", "phone", "email", "roles")
    .include("venues", (assigned) => assigned.select("venueId"))
    .include("acts", (assigned) => assigned.select("actId"))
    .include("festivals", (assigned) => assigned.select("festivalId"));
}

export async function listContacts(db: Reader, owner: ContactOwner): Promise<ContactSummary[]> {
  const ids = await assignedIds(db, owner);
  if (ids.length === 0) {
    return [];
  }
  const rows = await withAssignments(db)
    .where((contact) => contact.id.in(ids))
    .all();
  return rows.map((row) => toContactSummary(row)).toSorted(byName);
}

export async function listAllContacts(db: Reader): Promise<ContactSummary[]> {
  const rows = await withAssignments(db).all();
  return rows.map((row) => toContactSummary(row)).toSorted(byName);
}

export async function getContact(db: Reader, id: ContactId): Promise<Contact | undefined> {
  const row = await db.orm.Contact.where({ id })
    .include("venues", (assigned) => assigned.select("venueId"))
    .include("acts", (assigned) => assigned.select("actId"))
    .include("festivals", (assigned) => assigned.select("festivalId"))
    .first();
  return row ? toContact(row) : undefined;
}

function withNamedAssignments(db: Reader) {
  return db.orm.Contact.include("venues", (assigned) =>
    assigned.include("venue", (venue) => venue.select("id", "name")),
  )
    .include("acts", (assigned) => assigned.include("act", (act) => act.select("id", "name")))
    .include("festivals", (assigned) =>
      assigned.include("festival", (festival) => festival.select("id", "name", "startDate")),
    );
}

export async function listContactDirectory(db: Reader): Promise<ContactListItem[]> {
  const rows = await withNamedAssignments(db).all();
  return rows.map((row) => toContactListItem(row)).toSorted(byName);
}

export async function getContactDetail(
  db: Reader,
  id: ContactId,
): Promise<ContactDetail | undefined> {
  const row = await withNamedAssignments(db)
    .where({ id })
    .include("gigs", (link) =>
      link.include("gig", (gig) => gig.select("id", "title", "date", "status")),
    )
    .first();
  return row ? toContactDetail(row) : undefined;
}
