import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "RequestBlock",
  content: {
    date: t({ de: "Termin", en: "Date" }),
    dateOpen: t({ de: "Tag offen", en: "Day open" }),
    title: t({ de: "Anfrage", en: "Request" }),
    requestedOn: t({ de: "Angefragt am", en: "Requested on" }),
    requestedOnBy: insert(t({ de: "{{date}} von {{name}}", en: "{{date}} by {{name}}" })),
    with: t({ de: "Bei", en: "With" }),
    infoAddress: t({ de: "Info-Adresse", en: "General address" }),
    followUpOn: t({ de: "Nachfassen am", en: "Follow up on" }),
    change: t({ de: "Ändern", en: "Change" }),
    changeFollowUp: t({ de: "Nachfassdatum ändern", en: "Change follow-up date" }),
    setFollowUp: t({ de: "Nachfassdatum setzen", en: "Set follow-up date" }),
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
    venueYes: {
      venue: t({ de: "Venue sagt zu", en: "Venue says yes" }),
      act: t({ de: "Band sagt zu", en: "Band says yes" }),
      festival: t({ de: "Festival sagt zu", en: "Festival says yes" }),
    },
    followedUp: t({ de: "Nachgefasst · +7 Tage", en: "Followed up · +7 days" }),
    close: t({ de: "Absage oder zurückziehen", en: "Decline or withdraw" }),
    tellVenue: {
      venue: t({
        de: "Zurückgezogen. Sag der Venue noch ab.",
        en: "Withdrawn. Let the venue know.",
      }),
      act: t({
        de: "Zurückgezogen. Sag der Band noch ab.",
        en: "Withdrawn. Let the band know.",
      }),
      festival: t({
        de: "Zurückgezogen. Sag dem Festival noch ab.",
        en: "Withdrawn. Let the festival know.",
      }),
    },
    venueTold: {
      venue: t({ de: "Absage geschickt", en: "Venue told" }),
      act: t({ de: "Absage geschickt", en: "Band told" }),
      festival: t({ de: "Absage geschickt", en: "Festival told" }),
    },
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
