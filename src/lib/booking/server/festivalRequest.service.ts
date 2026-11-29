import type { ContactSummary } from "#lib/contact/contact.types.js";
import { festivalLabel } from "#lib/festival/festival.js";
import { festivalSpan } from "#lib/festival/server/festival.service.js";
import { insertGig } from "#lib/gig/server/gig.service.js";
import { dropOtherBookers, linkAsBooker } from "#lib/gig/server/gigContact.service.js";
import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { requestStart } from "../booking";
import type { NewRequestInput } from "../booking.schema";
import { askedContact } from "./newRequest.service";
import type { Requester } from "./newRequest.service";

type FestivalRequestRefusal = "foreignContact" | "unknownFestival" | "festivalOver";

type Terms = Pick<NewRequestInput, "dealType" | "fee" | "followUpWeeks" | "note">;

async function insertFestivalRequest(
  tx: Tx,
  festival: NonNullable<Awaited<ReturnType<typeof festivalSpan>>>,
  {
    contact,
    userId,
    today,
    followUpWeeks,
    ...terms
  }: Terms & Requester & { contact: ContactSummary | undefined },
): Promise<GigId> {
  const id = await insertGig(tx, {
    title: festivalLabel(festival),
    date: festival.startDate,
    openUntil: festival.endDate,
    venueId: festival.venueId,
    answerBy: null,
    status: "requested",
    requestedById: userId,
    requestTo: "festival",
    ...requestStart({ today, date: festival.endDate, weeks: followUpWeeks }),
    dealType: terms.dealType,
    fee: terms.fee,
    notes: terms.note,
    type: "festival",
    festivalId: festival.id,
  });
  await (contact ? linkAsBooker(tx, id, contact) : dropOtherBookers(tx, id, null));
  return id;
}

export function createFestivalRequest(
  db: Db,
  { festivalId, contactId, ...terms }: NewRequestInput,
  requester: Requester,
): Promise<GigId[] | FestivalRequestRefusal> {
  return transaction(db, async (tx) => {
    const festival = festivalId === null ? undefined : await festivalSpan(tx, festivalId);
    if (festival === undefined) {
      return "unknownFestival";
    }
    if (festival.endDate < requester.today) {
      return "festivalOver";
    }
    const contact = await askedContact(tx, contactId, { kind: "festival", id: festival.id });
    if (contact === "foreignContact") {
      return contact;
    }
    return [await insertFestivalRequest(tx, festival, { ...terms, ...requester, contact })];
  });
}
