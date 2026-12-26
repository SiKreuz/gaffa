import { belongsTo } from "#lib/contact/contact.js";
import type { ContactOwner, ContactSummary } from "#lib/contact/contact.types.js";
import { toRoles, toRolesColumn } from "#lib/contact/server/contact.mapper.js";
import { getContact, listContacts } from "#lib/contact/server/contact.service.js";
import { contactRoles } from "#lib/enums.js";
import { actIdSchema, contactIdSchema, festivalIdSchema, venueIdSchema } from "#lib/ids.js";
import type { ActId, ContactId, FestivalId, GigId, VenueId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Models, Reader, Scalars, Tx } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { LinkContactInput } from "../gig.schema";

type GigOwners = {
  venueId: VenueId | null;
  headlinerId: ActId | null;
  festivalId: FestivalId | null;
};

type GigOwnersRow = Pick<Scalars<Models.Gig>, "venueId" | "headlinerId" | "festivalId">;

const toGigOwners = (row: GigOwnersRow): GigOwners => ({
  venueId: venueIdSchema.nullable().parse(row.venueId),
  headlinerId: actIdSchema.nullable().parse(row.headlinerId),
  festivalId: festivalIdSchema.nullable().parse(row.festivalId),
});

export const venueOwner = (id: VenueId | null): ContactOwner | null =>
  id === null ? null : { kind: "venue", id };

export const actOwner = (id: ActId | null): ContactOwner | null =>
  id === null ? null : { kind: "act", id };

export const festivalOwner = (id: FestivalId | null): ContactOwner | null =>
  id === null ? null : { kind: "festival", id };

const ownersOf = ({ venueId, headlinerId, festivalId }: GigOwners): ContactOwner[] =>
  [venueOwner(venueId), actOwner(headlinerId), festivalOwner(festivalId)].filter(
    (owner) => owner !== null,
  );

export async function listGigContactChoices(db: Reader, gig: GigOwners): Promise<ContactSummary[]> {
  const lists = await Promise.all(ownersOf(gig).map((owner) => listContacts(db, owner)));
  const unique = new Map(lists.flat().map((contact) => [contact.id, contact]));
  return [...unique.values()].toSorted(byName);
}

export function linkContact(
  db: Db,
  gigId: GigId,
  { contactId, roles }: LinkContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId })
      .select("venueId", "headlinerId", "festivalId")
      .first();
    const contact = await getContact(tx, contactId);
    const linked = (await tx.orm.GigContact.where({ gigId, contactId }).first()) !== null;
    if (
      gig === null ||
      contact === undefined ||
      (!linked && !ownersOf(toGigOwners(gig)).some((owner) => belongsTo(contact, owner)))
    ) {
      return false;
    }
    await tx.orm.GigContact.where({ gigId, contactId }).deleteFirst();
    await tx.orm.GigContact.create({ gigId, contactId, roles: toRolesColumn(roles) });
    return true;
  });
}

export async function unlinkContact(db: Db, gigId: GigId, contactId: ContactId): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigContact.where({ gigId, contactId }).deleteFirst());
}

export async function askedContact(
  db: Reader,
  contactId: ContactId | null,
  owner: ContactOwner | null,
): Promise<ContactSummary | "foreignContact" | undefined> {
  if (contactId === null) {
    return;
  }
  const contact = await getContact(db, contactId);
  return contact !== undefined && owner !== null && belongsTo(contact, owner)
    ? contact
    : "foreignContact";
}

export async function setBooker(tx: Tx, gigId: GigId, contact: ContactSummary | undefined) {
  await (contact ? linkAsBooker(tx, gigId, contact) : dropOtherBookers(tx, gigId, null));
}

async function linkAsBooker(tx: Tx, gigId: GigId, contact: ContactSummary) {
  const roles = contactRoles.filter((role) => role === "booker" || contact.roles.includes(role));
  await tx.orm.GigContact.where({ gigId, contactId: contact.id }).deleteFirst();
  await tx.orm.GigContact.create({ gigId, contactId: contact.id, roles: toRolesColumn(roles) });
  await dropOtherBookers(tx, gigId, contact.id);
}

async function dropOtherBookers(tx: Tx, gigId: GigId, bookerId: ContactId | null) {
  const links = await tx.orm.GigContact.where({ gigId }).select("contactId", "roles").all();
  for (const { contactId, roles: column } of links) {
    const roles = toRoles(column);
    if (contactId !== bookerId && roles.includes("booker")) {
      const kept = roles.filter((role) => role !== "booker");
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      await tx.orm.GigContact.where({ gigId, contactId }).updateFirst({
        roles: toRolesColumn(kept),
      });
    }
  }
}

const hasBooker = (column: string) => toRoles(column).includes("booker");

export async function relinkContacts(
  tx: Tx,
  gigId: GigId,
  { from, to }: { from: ContactOwner | null; to: ContactOwner | null },
) {
  const gig = await tx.orm.Gig.where({ id: gigId })
    .select("venueId", "headlinerId", "festivalId")
    .first();
  const kept = gig === null ? [] : ownersOf(toGigOwners(gig));
  const dropped = from === null ? [] : await listContacts(tx, from);
  const droppedIds = dropped
    .filter((contact) => !kept.some((owner) => belongsTo(contact, owner)))
    .map((contact) => contact.id);
  if (droppedIds.length > 0) {
    await tx.orm.GigContact.where({ gigId })
      .where((link) => link.contactId.in(droppedIds))
      .deleteAll();
  }
  const added = to === null ? [] : await listContacts(tx, to);
  if (added.length === 0) {
    return;
  }
  const links = await tx.orm.GigContact.where({ gigId }).select("contactId", "roles").all();
  const booked = links.some((link) => hasBooker(link.roles));
  const linked = new Set(links.map((link) => contactIdSchema.parse(link.contactId)));
  const fresh = added.filter((contact) => !linked.has(contact.id));
  if (fresh.length === 0) {
    return;
  }
  const booker = booked ? undefined : fresh.find((contact) => contact.roles.includes("booker"));
  await tx.orm.GigContact.createAndCount(
    fresh.map((contact) => ({
      gigId,
      contactId: contact.id,
      roles: toRolesColumn(
        contact === booker ? contact.roles : contact.roles.filter((role) => role !== "booker"),
      ),
    })),
  );
}
