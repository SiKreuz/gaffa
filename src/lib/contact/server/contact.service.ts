import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { ContactInput } from "../contact.schema";
import type { Contact, ContactSummary } from "../contact.types";
import { toContact, toContactSummary } from "./contact.mapper";

export function createContact(db: Db, input: ContactInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Contact.create({ id, ...input });
    return id;
  });
}

export async function updateContact(db: Db, id: string, input: ContactInput) {
  await transaction(db, (tx) => tx.orm.Contact.where({ id }).update(input));
}

export async function deleteContact(db: Db, id: string) {
  await transaction(db, (tx) => tx.orm.Contact.where({ id }).delete());
}

export async function listContacts(db: Reader): Promise<ContactSummary[]> {
  const rows = await db.orm.Contact.select("id", "name", "company", "phone", "email").all();
  return rows.map((row) => toContactSummary(row)).toSorted(byName);
}

export async function getContact(db: Reader, id: string): Promise<Contact | undefined> {
  const row = await db.orm.Contact.where({ id }).first();
  return row ? toContact(row) : undefined;
}
