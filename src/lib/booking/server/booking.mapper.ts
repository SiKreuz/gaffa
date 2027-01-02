import { festivalLabel } from "#lib/festival/festival.js";
import type { GigFigures } from "#lib/gig/gig.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import { soundEngineerOpen } from "#lib/tech/tech.js";
import type { Member } from "#lib/user/user.types.js";

import { availabilityOf, requestContact } from "../booking";
import { bookingOptionSchema } from "../booking.types";
import type { BookingOption } from "../booking.types";

export function toBookingOption(
  gig: GigDetail,
  { net, tripKm }: Pick<GigFigures, "net" | "tripKm">,
  members: readonly Member[],
): BookingOption {
  return bookingOptionSchema.parse({
    id: gig.id,
    title: gig.basics.title,
    date: gig.basics.date,
    openUntil: gig.basics.openUntil,
    status: gig.basics.status,
    venue: gig.venue ? { name: gig.venue.name, city: gig.venue.city } : null,
    to: gig.request?.to ?? "venue",
    act: gig.headliner,
    festival: gig.festival && { ...gig.festival, name: festivalLabel(gig.festival) },
    contact: requestContact(gig.contacts)?.contact.name ?? null,
    requestedAt: gig.request?.requestedAt ?? null,
    followUpOn: gig.request?.followUpOn ?? null,
    venueAcceptedAt: gig.request?.venueAcceptedAt ?? null,
    answerBy: gig.basics.answerBy,
    outcome: gig.request?.outcome ?? null,
    note: gig.closure === null || gig.closure.reason === "" ? null : gig.closure.reason,
    venueTold: (gig.request?.venueToldAt ?? null) !== null,
    availability: availabilityOf(members, gig.rsvps),
    rsvps: gig.rsvps,
    dealType: gig.deal.dealType,
    fee: gig.deal.fee,
    net,
    tripKm,
    engineerOpen: soundEngineerOpen(gig.tech),
    houseEngineer: gig.tech.houseEngineer,
  });
}
