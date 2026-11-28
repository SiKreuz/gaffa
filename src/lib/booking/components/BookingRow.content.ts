import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";
import gigContent from "#lib/gig/gig.content.js";

import bookingContent from "../booking.content";

const { infoAddress, dueToday, dueSince, stale, requestOutcome } = bookingContent.content;

export default {
  key: "BookingRow",
  content: {
    dateOpen: t({ de: "Tag offen", en: "Day open" }),
    status: enumsContent.content.gigStatus,
    outcome: requestOutcome,
    support: enumsContent.content.gigType.support,
    venueOpen: gigContent.content.venueOpen,
    infoAddress,
    distance: gigContent.content.distance,
    dueToday,
    dueSince,
    stale,
    requestedOn: insert(t({ de: "angefragt {{date}}", en: "requested {{date}}" })),
    acceptedOn: insert(t({ de: "Zusage am {{date}}", en: "Yes on {{date}}" })),
    requestedOnShort: insert(t({ de: "Angefragt {{date}}", en: "Requested {{date}}" })),
    followUpOn: insert(t({ de: "Nachfassen am {{date}}", en: "Follow up on {{date}}" })),
    followUpOnShort: insert(t({ de: "nachfassen am {{date}}", en: "follow up on {{date}}" })),
    bandDecides: insert(
      t({
        de: "Band entscheidet · {{answered}} von {{total}} Antworten",
        en: "Band decides · {{answered}} of {{total}} answers",
      }),
    ),
    bandDecidesShort: insert(
      t({
        de: "Band entscheidet · {{answered}} von {{total}}",
        en: "Band decides · {{answered}} of {{total}}",
      }),
    ),
    answerBy: insert(t({ de: "Antwort bis {{date}}", en: "Answer by {{date}}" })),
    allIn: insert(t({ de: "Alle {{count}} können", en: "All {{count}} can" })),
    yesCount: t({
      de: plural({ one: "{{count}} kann", other: "{{count}} können" }),
      en: plural({ one: "{{count}} can", other: "{{count}} can" }),
    }),
    openNames: insert(t({ de: "{{names}} offen", en: "{{names}} open" })),
    outNames: insert(t({ de: "ohne {{names}}", en: "without {{names}}" })),
    followedUp: t({ de: "Nachgefasst", en: "Followed up" }),
    withdraw: t({ de: "Zurückziehen", en: "Withdraw" }),
    closePassed: t({ de: "Abschließen", en: "Close" }),
    open: t({ de: "Öffnen", en: "Open" }),
    venueYes: {
      venue: t({ de: "Venue sagt zu", en: "Venue says yes" }),
      act: t({ de: "Band sagt zu", en: "Band says yes" }),
      festival: t({ de: "Festival sagt zu", en: "Festival says yes" }),
    },
  },
} satisfies Dictionary;
