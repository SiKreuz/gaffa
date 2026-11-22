import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "RequestBlock",
  content: {
    title: t({ de: "Anfrage", en: "Request" }),
    requestedOn: t({ de: "Angefragt am", en: "Requested on" }),
    requestedOnBy: insert(t({ de: "{{date}} von {{name}}", en: "{{date}} by {{name}}" })),
    with: t({ de: "Bei", en: "With" }),
    infoAddress: t({ de: "Info-Adresse", en: "General address" }),
    followUpOn: t({ de: "Nachfassen am", en: "Follow up on" }),
    dueToday: t({ de: "Nachfassen heute fällig", en: "Follow-up due today" }),
    dueSince: t({
      de: plural({
        one: "Nachfassen seit {{count}} Tag fällig",
        other: "Nachfassen seit {{count}} Tagen fällig",
      }),
      en: plural({
        one: "Follow-up overdue by {{count}} day",
        other: "Follow-up overdue by {{count}} days",
      }),
    }),
    stale: t({
      de: plural({
        one: "Seit {{count}} Woche keine Antwort",
        other: "Seit {{count}} Wochen keine Antwort",
      }),
      en: plural({
        one: "No answer for {{count}} week",
        other: "No answer for {{count}} weeks",
      }),
    }),
    venueYes: t({ de: "Venue sagt zu", en: "Venue says yes" }),
    followedUp: t({ de: "Nachgefasst · +7 Tage", en: "Followed up · +7 days" }),
    close: t({ de: "Absage oder zurückziehen", en: "Decline or withdraw" }),
    tellVenue: t({
      de: "Zurückgezogen. Sag der Venue noch ab.",
      en: "Withdrawn. Let the venue know.",
    }),
    venueTold: t({ de: "Absage geschickt", en: "Venue told" }),
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
