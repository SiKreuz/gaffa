import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import financeContent from "../finance.content";

export default {
  key: "SettleDialog",
  content: {
    titleGig: t({ de: "Gig abrechnen", en: "Settle gig" }),
    titleTour: t({ de: "Tour abrechnen", en: "Settle tour" }),
    whoPlayed: t({ de: "Wer hat gespielt?", en: "Who played?" }),
    engineerName: insert(t({ de: "{{name}} (Tontechnik)", en: "{{name}} (sound engineer)" })),
    equalShares: t({
      de: plural({
        one: "{{count}} Person zu {{amount}} · Bandanteil {{cut}}",
        other: "{{count}} Personen zu je {{amount}} · Bandanteil {{cut}}",
      }),
      en: plural({
        one: "{{count}} person, {{amount}} · band cut {{cut}}",
        other: "{{count}} people, {{amount}} each · band cut {{cut}}",
      }),
    }),
    shares: t({
      de: plural({
        one: "{{count}} Person · Bandanteil {{cut}}",
        other: "{{count}} Personen · Bandanteil {{cut}}",
      }),
      en: plural({
        one: "{{count}} person · band cut {{cut}}",
        other: "{{count}} people · band cut {{cut}}",
      }),
    }),
    keep: t({
      de: "Anteile der Mitglieder im Bandkonto lassen",
      en: "Keep the members' shares in the band account",
    }),
    kept: insert(
      t({
        de: "Tontechnik {{engineer}} · Bandkonto {{cut}}",
        en: "Sound engineer {{engineer}} · band account {{cut}}",
      }),
    ),
    keptAll: insert(
      t({
        de: "Alles bleibt im Bandkonto: {{cut}}",
        en: "All of it stays in the band account: {{cut}}",
      }),
    ),
    keepHint: t({
      de: "Die Mitglieder bekommen nichts ausgezahlt, die Tontechnik ihren Anteil wie sonst.",
      en: "Members get no payout; the sound engineer gets their usual share.",
    }),
    engineerFirst: t({
      de: "Tontechnik vor dem Bandanteil auszahlen",
      en: "Pay the sound engineer before the band cut",
    }),
    engineerFirstHint: t({
      de: "Die Tontechnik bekommt ihren Anteil vom ganzen Gewinn, der Bandanteil wird erst danach abgezogen.",
      en: "The sound engineer gets their share of the whole profit, the band cut comes off afterwards.",
    }),
    shortfall: financeContent.content.shortfall,
    lockHint: t({
      de: "Danach sind keine neuen Buchungen möglich, bis die Abrechnung wieder geöffnet wird.",
      en: "After this, no entries can be added or changed until the settlement is reopened.",
    }),
    cancel: commonContent.content.cancel,
    settle: financeContent.content.settle,
  },
} satisfies Dictionary;
