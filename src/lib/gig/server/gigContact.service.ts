import { belongsTo } from "#lib/contact/contact.js";
import type { ContactOwner } from "#lib/contact/contact.js";
import type { ContactSummary } from "#lib/contact/contact.types.js";
import { toRoles, toRolesColumn } from "#lib/contact/server/contact.mapper.js";
import { getContact, listContacts } from "#lib/contact/server/contact.service.js";
import { contactRoles } from "#lib/enums.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { LinkContactInput } from "../gig.schema";

type GigOwners = { venueId: string | null; headlinerId: string | null };

export const venueOwner = (id: string | null): ContactOwner | null =>
  id === null ? null : { kind: "venue", id };

export const actOwner = (id: string | null): ContactOwner | null =>
  id === null ? null : { kind: "act", id };

const ownersOf = ({ venueId, headlinerId }: GigOwners): ContactOwner[] =>
  [venueOwner(venueId), actOwner(headlinerId)].filter((owner) => owner !== null);

export async function listGigContactChoices(db: Reader, gig: GigOwners): Promise<ContactSummary[]> {
  const lists = await Promise.all(ownersOf(gig).map((owner) => listContacts(db, owner)));
  return lists.flat().toSorted(byName);
}

export function linkContact(
  db: Db,
  gigId: string,
  { contactId, roles }: LinkContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("venueId", "headlinerId").first();
    const contact = await getContact(tx, contactId);
    if (
      gig === null ||
      contact === undefined ||
      !ownersOf(gig).some((owner) => belongsTo(contact, owner))
    ) {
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

const hasBooker = (column: string) => toRoles(column).includes("booker");

export async function relinkContacts(
  tx: Tx,
  gigId: string,
  { from, to }: { from: ContactOwner | null; to: ContactOwner | null },
) {
  const dropped = from === null ? [] : await listContacts(tx, from);
  const droppedIds = dropped.map((contact) => contact.id);
  if (droppedIds.length > 0) {
    await tx.orm.GigContact.where({ gigId })
      .where((link) => link.contactId.in(droppedIds))
      .deleteAll();
  }
  const added = to === null ? [] : await listContacts(tx, to);
  if (added.length === 0) {
    return;
  }
  const kept = await tx.orm.GigContact.where({ gigId }).select("roles").all();
  const booked = kept.some((link) => hasBooker(link.roles));
  await tx.orm.GigContact.createAndCount(
    added.map((contact) => ({
      gigId,
      contactId: contact.id,
      roles: toRolesColumn(
        booked ? contact.roles.filter((role) => role !== "booker") : contact.roles,
      ),
    })),
  );
}
