import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

export default {
  key: "NewRequestDialog",
  content: {
    title: t({ de: "Neue Anfrage", en: "New request" }),
    to: t({ de: "Anfrage an", en: "Request to" }),
    toVenue: t({ de: "Venue", en: "Venue" }),
    toAct: t({ de: "Band (Support)", en: "Band (support)" }),
    venue: t({ de: "Venue", en: "Venue" }),
    venueOptional: t({ de: "Venue (optional)", en: "Venue (optional)" }),
    venueOptionalHint: t({
      de: "Gilt für alle Termine. Leer lassen, wenn sie noch nicht feststeht oder je Termin anders ist.",
      en: "Applies to every date. Leave it empty if it isn't fixed yet or differs per date.",
    }),
    act: t({ de: "Band", en: "Band" }),
    newAct: t({
      de: "Neue Band – Kontakte kannst du später ergänzen.",
      en: "New band – you can add contacts later.",
    }),
    newVenue: t({
      de: "Neue Venue – Adresse kannst du später ergänzen.",
      en: "New venue – you can add the address later.",
    }),
    name: commonContent.content.name,
    nameHint: t({
      de: "Optional – sonst heißt der Gig wie die Venue. Gilt für alle Termine.",
      en: "Optional – the gig is named after the venue otherwise. Applies to every date.",
    }),
    nameHintAct: insert(
      t({
        de: "Optional – sonst heißt der Gig „Support {{band}}“. Gilt für alle Termine.",
        en: "Optional – the gig is named “Support {{band}}” otherwise. Applies to every date.",
      }),
    ),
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
