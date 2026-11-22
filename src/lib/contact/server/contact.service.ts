import { hasAct } from "#lib/act/server/act.service.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import type { ContactOwner } from "../contact";
import type { ContactInput } from "../contact.schema";
import type { Contact, ContactSummary } from "../contact.types";
import { toContact, toContactRow, toContactSummary } from "./contact.mapper";

const ownerColumn = (owner: ContactOwner) =>
  owner.kind === "act" ? { actId: owner.id } : { venueId: owner.id };

export function createContact(
  db: Db,
  owner: ContactOwner,
  input: ContactInput,
): Promise<string | undefined> {
  return transaction(db, async (tx) => {
    const exists = owner.kind === "act" ? hasAct : hasVenue;
    if (!(await exists(tx, owner.id))) {
      return;
    }
    const id = newId();
    await tx.orm.Contact.create({ id, ...ownerColumn(owner), ...toContactRow(input) });
    return id;
  });
}

type OwnedContact = { owner: ContactOwner; id: string };

export function updateContact(
  db: Db,
  { owner, id }: OwnedContact,
  input: ContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const row = await tx.orm.Contact.where({ id, ...ownerColumn(owner) }).update(
      toContactRow(input),
    );
    return row !== null;
  });
}

export async function deleteContact(db: Db, { owner, id }: OwnedContact): Promise<void> {
  await transaction(db, (tx) => tx.orm.Contact.where({ id, ...ownerColumn(owner) }).delete());
}

const summaryColumns = ["id", "venueId", "actId", "name", "phone", "email", "roles"] as const;

export async function listContacts(db: Reader, owner: ContactOwner): Promise<ContactSummary[]> {
  const rows = await db.orm.Contact.where(ownerColumn(owner))
    .select(...summaryColumns)
    .all();
  return rows.map((row) => toContactSummary(row)).toSorted(byName);
}

export async function listAllContacts(db: Reader): Promise<ContactSummary[]> {
  const rows = await db.orm.Contact.select(...summaryColumns).all();
  return rows.map((row) => toContactSummary(row)).toSorted(byName);
}

export async function getContact(db: Reader, id: string): Promise<Contact | undefined> {
  const row = await db.orm.Contact.where({ id }).first();
  return row ? toContact(row) : undefined;
}
