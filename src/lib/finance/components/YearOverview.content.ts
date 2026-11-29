import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "YearOverview",
  content: {
    title: insert(t({ de: "Jahresübersicht {{year}}", en: "Year overview {{year}}" })),
    years: t({ de: "Jahr wählen", en: "Choose a year" }),
    previous: t({ de: "Vorheriges Jahr", en: "Previous year" }),
    next: t({ de: "Nächstes Jahr", en: "Next year" }),
    download: t({ de: "CSV exportieren", en: "Export CSV" }),
    figures: t({ de: "Jahresergebnis", en: "Result of the year" }),
    income: t({ de: "Einnahmen", en: "Income" }),
    costs: t({ de: "Ausgaben", en: "Costs" }),
    result: t({ de: "Ergebnis", en: "Result" }),
    estimatedPart: insert(
      t({ de: "davon {{amount}} geschätzt", en: "of which {{amount}} estimated" }),
    ),
    caption: t({ de: "Ergebnis je Gig und Tour", en: "Result per gig and tour" }),
    row: t({ de: "Gig oder Tour", en: "Gig or tour" }),
    estimated: t({ de: "geschätzt", en: "estimated" }),
    partly: t({ de: "teils geschätzt", en: "partly estimated" }),
    tourGigs: t({
      de: plural({ one: "{{count}} Gig", other: "{{count}} Gigs" }),
      en: plural({ one: "{{count}} gig", other: "{{count}} gigs" }),
    }),
    band: t({ de: "Band allgemein", en: "Band in general" }),
    bandTotal: t({ de: "Summe Band allgemein", en: "Band in general, total" }),
    total: insert(t({ de: "Gesamt {{year}}", en: "Total {{year}}" })),
    categories: enumsContent.content.ledgerCategory,
    empty: insert(
      t({
        de: "Noch keine Gigs und Buchungen in {{year}}.",
        en: "No gigs and no entries in {{year}} yet.",
      }),
    ),
    hint: t({
      de: "Wo ein Gig Buchungen hat, zählen sie. Sonst steht die eingefrorene oder aktuelle Planung da, markiert als „geschätzt“.",
      en: "Where a gig has entries, they count. Otherwise its frozen or current estimate is shown, marked “estimated”.",
    }),
  },
} satisfies Dictionary;
