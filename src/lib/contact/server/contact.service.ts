import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { ContactInput } from "../contact.schema";
import type { Contact, ContactSummary } from "../contact.types";
import { toContact, toContactRow, toContactSummary } from "./contact.mapper";

export function createContact(db: Db, input: ContactInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Contact.create({ id, ...toContactRow(input) });
    return id;
  });
}

export function updateContact(db: Db, id: string, input: ContactInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Contact.where({ id }).update(toContactRow(input))) !== null,
  );
}

export async function deleteContact(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Contact.where({ id }).delete());
}

export async function listContacts(db: Reader): Promise<ContactSummary[]> {
  const rows = await db.orm.Contact.select(
    "id",
    "name",
    "company",
    "phone",
    "email",
    "roles",
  ).all();
  return rows.map((row) => toContactSummary(row)).toSorted(byName);
}

export async function getContact(db: Reader, id: string): Promise<Contact | undefined> {
  const row = await db.orm.Contact.where({ id }).first();
  return row ? toContact(row) : undefined;
}
