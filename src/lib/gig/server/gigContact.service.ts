import { toRolesColumn } from "#lib/contact/server/contact.mapper.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { LinkContactInput } from "../gig.schema";

export function linkContact(
  db: Db,
  gigId: string,
  { contactId, roles }: LinkContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("venueId").first();
    const contact = await getContact(tx, contactId);
    if (gig === null || contact === undefined || contact.venueId !== gig.venueId) return false;
    await tx.orm.GigContact.where({ gigId, contactId }).delete();
    await tx.orm.GigContact.create({ gigId, contactId, roles: toRolesColumn(roles) });
    return true;
  });
}

export async function unlinkContact(db: Db, gigId: string, contactId: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigContact.where({ gigId, contactId }).delete());
}
