import type { ContactSummary } from "#lib/contact/contact.types.js";
import { toRoles, toRolesColumn } from "#lib/contact/server/contact.mapper.js";
import { getContact, listContacts } from "#lib/contact/server/contact.service.js";
import { contactRoles } from "#lib/enums.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import type { LinkContactInput } from "../gig.schema";

export function linkContact(
  db: Db,
  gigId: string,
  { contactId, roles }: LinkContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("venueId").first();
    const contact = await getContact(tx, contactId);
    if (gig === null || contact === undefined || contact.venueId !== gig.venueId) {
      return false;
    }
    await tx.orm.GigContact.where({ gigId, contactId }).delete();
    await tx.orm.GigContact.create({ gigId, contactId, roles: toRolesColumn(roles) });
    return true;
  });
}

export async function unlinkContact(db: Db, gigId: string, contactId: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigContact.where({ gigId, contactId }).delete());
}

export async function linkAsBooker(tx: Tx, gigId: string, contact: ContactSummary) {
  const roles = contactRoles.filter((role) => role === "booker" || contact.roles.includes(role));
  await tx.orm.GigContact.where({ gigId, contactId: contact.id }).delete();
  await tx.orm.GigContact.create({ gigId, contactId: contact.id, roles: toRolesColumn(roles) });
  await dropOtherBookers(tx, gigId, contact.id);
}

export async function dropOtherBookers(tx: Tx, gigId: string, bookerId: string | null) {
  const links = await tx.orm.GigContact.where({ gigId }).select("contactId", "roles").all();
  for (const { contactId, roles: column } of links) {
    const roles = toRoles(column);
    if (contactId !== bookerId && roles.includes("booker")) {
      const kept = roles.filter((role) => role !== "booker");
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      await tx.orm.GigContact.where({ gigId, contactId }).update({ roles: toRolesColumn(kept) });
    }
  }
}

export async function linkVenueContacts(tx: Tx, gigId: string, venueId: string | null) {
  await tx.orm.GigContact.where({ gigId }).deleteAll();
  if (venueId === null) {
    return;
  }
  const contacts = await listContacts(tx, venueId);
  if (contacts.length === 0) {
    return;
  }
  await tx.orm.GigContact.createAndCount(
    contacts.map((contact) => ({
      gigId,
      contactId: contact.id,
      roles: toRolesColumn(contact.roles),
    })),
  );
}
