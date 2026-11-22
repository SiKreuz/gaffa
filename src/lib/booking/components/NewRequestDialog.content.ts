import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

export default {
  key: "NewRequestDialog",
  content: {
    title: t({ de: "Neue Anfrage", en: "New request" }),
    venue: t({ de: "Venue", en: "Venue" }),
    newVenue: t({
      de: "Neue Venue – Adresse kannst du später ergänzen.",
      en: "New venue – you can add the address later.",
    }),
    name: commonContent.content.name,
    nameHint: t({
      de: "Optional – sonst heißt der Gig wie die Venue. Gilt für alle Termine.",
      en: "Optional – the gig is named after the venue otherwise. Applies to every date.",
    }),
    contact: t({ de: "Angefragt bei", en: "Contact asked" }),
    infoAddress: t({ de: "Info-Adresse", en: "General address" }),
    contactRole: enumsContent.content.contactRole,
    deal: t({ de: "Deal", en: "Deal" }),
    dealType: enumsContent.content.dealType,
    fee: t({ de: "Gage (angefragt)", en: "Fee (asked)" }),
    followUp: t({ de: "Nachfassen in", en: "Follow up in" }),
    weeks: t({
      de: plural({ one: "{{count}} Woche", other: "{{count}} Wochen" }),
      en: plural({ one: "{{count}} week", other: "{{count}} weeks" }),
    }),
    note: t({ de: "Notiz", en: "Note" }),
    cancel: commonContent.content.cancel,
    submit: t({
      de: plural({ one: "{{count}} Anfrage anlegen", other: "{{count}} Anfragen anlegen" }),
      en: plural({ one: "Create {{count}} request", other: "Create {{count}} requests" }),
    }),
  },
} satisfies Dictionary;
