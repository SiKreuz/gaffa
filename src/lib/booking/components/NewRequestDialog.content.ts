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
    act: t({ de: "Band", en: "Band" }),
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
