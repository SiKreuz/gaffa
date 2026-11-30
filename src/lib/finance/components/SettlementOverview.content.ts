import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "SettlementOverview",
  content: {
    title: insert(t({ de: "Abrechnungen {{year}}", en: "Settlements {{year}}" })),
    years: t({ de: "Jahr wählen", en: "Choose a year" }),
    previous: t({ de: "Vorheriges Jahr", en: "Previous year" }),
    next: t({ de: "Nächstes Jahr", en: "Next year" }),
    download: t({ de: "CSV exportieren", en: "Export CSV" }),
    figures: t({ de: "Auf einen Blick", en: "At a glance" }),
    toSettleCount: t({ de: "Zum Abrechnen", en: "To settle" }),
    result: insert(t({ de: "Ergebnis {{year}}", en: "Result {{year}}" })),
    estimatedPart: insert(
      t({ de: "davon {{amount}} geschätzt", en: "of which {{amount}} estimated" }),
    ),
    openPayouts: t({ de: "Offene Auszahlungen", en: "Open payouts" }),
    toPeople: t({
      de: plural({ one: "an {{count}} Person", other: "an {{count}} Personen" }),
      en: plural({ one: "to {{count}} person", other: "to {{count}} people" }),
    }),
    groups: {
      toSettle: t({ de: "Zum Abrechnen", en: "To settle" }),
      upcoming: t({ de: "Kommend", en: "Upcoming" }),
      settled: t({ de: "Abgerechnet", en: "Settled" }),
    },
    hints: {
      toSettle: t({ de: "gespielt, noch nicht abgerechnet", en: "played, not settled yet" }),
      upcoming: t({ de: "Planung, Buchungen soweit da", en: "the plan, entries so far" }),
      settled: t({ de: "neueste zuerst", en: "newest first" }),
    },
    showAll: insert(t({ de: "Alle {{count}} anzeigen", en: "Show all {{count}}" })),
    showFewer: t({ de: "Weniger anzeigen", en: "Show fewer" }),
    gigOrTour: t({ de: "Gig oder Tour", en: "Gig or tour" }),
    planned: t({ de: "Geplant", en: "Planned" }),
    actual: t({ de: "Tatsächlich", en: "Actual" }),
    difference: t({ de: "Differenz", en: "Difference" }),
    tourGigs: t({
      de: plural({ one: "Tour · {{count}} Gig", other: "Tour · {{count}} Gigs" }),
      en: plural({ one: "Tour · {{count}} gig", other: "Tour · {{count}} gigs" }),
    }),
    entries: t({
      de: plural({ one: "{{count}} Buchung", other: "{{count}} Buchungen" }),
      en: plural({ one: "{{count}} entry", other: "{{count}} entries" }),
    }),
    open: insert(t({ de: "{{count}} offen", en: "{{count}} open" })),
    paidOut: insert(
      t({
        de: "{{paid}} von {{total}} Anteilen ausgezahlt",
        en: "{{paid}} of {{total}} shares paid out",
      }),
    ),
    noEntries: t({ de: "Noch keine Buchungen", en: "No entries yet" }),
    tourOwn: t({ de: "Tour selbst", en: "The tour itself" }),
    band: financeContent.content.scopes.band,
    status: enumsContent.content.gigStatus,
    empty: insert(
      t({
        de: "Noch keine Gigs und Buchungen in {{year}}.",
        en: "No gigs and no entries in {{year}} yet.",
      }),
    ),
  },
} satisfies Dictionary;
