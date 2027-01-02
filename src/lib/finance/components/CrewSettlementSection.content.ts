import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

const { result, expected, actual, difference, versusPlan, noEntries, planned } =
  financeContent.content;

export default {
  key: "CrewSettlementSection",
  content: {
    title: commonContent.content.settlement,
    result,
    expected,
    actual,
    difference,
    versusPlan,
    noEntries,
    planned,
    onTour: insert(
      t({
        de: "Fahrtkosten und Aufteilung laufen über die Tour {{tour}}:",
        en: "Travel costs and the split go through the tour {{tour}}:",
      }),
    ),
    tourFigures: t({ de: "Tour gesamt", en: "Tour total" }),
    unbooked: t({
      de: plural({
        one: "{{count}} von {{total}} Gigs der Tour hat noch keine Buchungen.",
        other: "{{count}} von {{total}} Gigs der Tour haben noch keine Buchungen.",
      }),
      en: plural({
        one: "{{count}} of {{total}} gigs on the tour has no entries yet.",
        other: "{{count}} of {{total}} gigs on the tour have no entries yet.",
      }),
    }),
    split: t({ de: "Aufteilung (Vorschau)", en: "Split (preview)" }),
    settled: enumsContent.content.gigStatus.settled,
    settledOn: insert(t({ de: "am {{date}}", en: "on {{date}}" })),
    expectedShare: financeContent.content.expectedShare,
    agreedShare: t({ de: "Dein vereinbarter Anteil", en: "Your agreed share" }),
    onlyThisGig: t({
      de: "Gilt für diesen Gig, nicht für die ganze Tour.",
      en: "For this gig, not for the whole tour.",
    }),
    later: {
      gig: t({
        de: "Wie sich dein Anteil ergibt, siehst du hier, sobald der Gig gespielt ist.",
        en: "You'll see how your share is worked out here once the gig is played.",
      }),
      tour: t({
        de: "Wie sich dein Anteil ergibt, siehst du hier, sobald der letzte Gig der Tour gespielt ist.",
        en: "You'll see how your share is worked out here once the last gig of the tour is played.",
      }),
    },
    profit: financeContent.content.profit,
    keptByBand: t({ de: "Bleibt im Bandkonto", en: "Stays in the band account" }),
    bandCut: financeContent.content.bandCut,
    bandCutPercent: financeContent.content.bandCutPercent,
    bandCutAfterEngineer: financeContent.content.bandCutAfterEngineer,
    units: t({ de: "Anteile insgesamt", en: "Shares in total" }),
    own: t({ de: "Dein Anteil", en: "Your share" }),
    ownUnits: insert(
      t({ de: "{{count}} von {{total}} Anteilen", en: "{{count}} of {{total}} shares" }),
    ),
    othersFirst: t({
      de: "Feste Beträge oder Mindestbeträge für andere gehen vor der Aufteilung ab.",
      en: "Fixed or minimum amounts for others come off before the split.",
    }),
    minimum: financeContent.content.minimum,
    fixed: financeContent.content.fixed,
    shortfall: financeContent.content.shortfall,
    submitInvoice: t({ de: "Rechnung einreichen", en: "Hand in an invoice" }),
    noShare: t({
      de: "Für dich ist hier kein Anteil eingetragen.",
      en: "No share is entered for you here.",
    }),
  },
} satisfies Dictionary;
