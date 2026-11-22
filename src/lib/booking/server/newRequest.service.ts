import type { ContactSummary } from "#lib/contact/contact.types.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { insertGig } from "#lib/gig/server/gig.service.js";
import { dropOtherBookers, linkAsBooker } from "#lib/gig/server/gigContact.service.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { findOrInsertVenue, findVenueByName } from "#lib/venue/server/venue.service.js";

import { requestStart } from "../booking";
import type { NewRequestInput } from "../booking.schema";

type Requester = { userId: string; today: string };

type NewRequestRefusal = "pastDate" | "foreignContact";

type Request = Omit<NewRequestInput, "venueName" | "contactId" | "dates"> &
  Requester & {
    venue: { id: string; name: string };
    contact: ContactSummary | undefined;
  };

async function insertRequest(tx: Tx, date: string, request: Request): Promise<string> {
  const { venue, contact, userId, today, followUpWeeks, dealType, fee, note } = request;
  const id = await insertGig(tx, {
    title: request.title || venue.name,
    date,
    venueId: venue.id,
    answerBy: null,
    status: "requested",
    requestedById: userId,
    ...requestStart({ today, date, weeks: followUpWeeks }),
    dealType,
    fee,
    notes: note,
  });
  await (contact ? linkAsBooker(tx, id, contact) : dropOtherBookers(tx, id, null));
  return id;
}

export function createRequests(
  db: Db,
  { venueName, contactId, dates, ...terms }: NewRequestInput,
  requester: Requester,
): Promise<string[] | NewRequestRefusal> {
  if (dates.some((date) => date < requester.today)) {
    return Promise.resolve("pastDate");
  }
  return transaction(db, async (tx) => {
    const contact = contactId === null ? undefined : await getContact(tx, contactId);
    const known = contactId === null ? undefined : await findVenueByName(tx, venueName);
    if (contactId !== null && (contact === undefined || contact.venueId !== known?.id)) {
      return "foreignContact";
    }
    const venue = await findOrInsertVenue(tx, venueName);
    const ids: string[] = [];
    for (const date of dates) {
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      ids.push(await insertRequest(tx, date, { ...terms, ...requester, venue, contact }));
    }
    return ids;
  });
}
