import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "InvoiceTodo",
  content: {
    title: insert(t({ de: "Rechnung von {{name}}", en: "Invoice from {{name}}" })),
    shareCount: t({
      de: plural({ one: "{{count}} Anteil", other: "{{count}} Anteile" }),
      en: plural({ one: "{{count}} share", other: "{{count}} shares" }),
    }),
    withdraw: t({ de: "Zurückziehen", en: "Withdraw" }),
    withdrawOf: insert(t({ de: "{{invoice}} zurückziehen", en: "Withdraw the {{invoice}}" })),
    withdrawQuestion: insert(
      t({
        de: "{{invoice}} zurückziehen? Ihre Anteile sind dann wieder offen und die Datei wird gelöscht.",
        en: "Withdraw the {{invoice}}? Its shares become open again and the file is deleted.",
      }),
    ),
    fromGigs: t({
      de: plural({ one: "Anteil aus {{count}} Gig", other: "Anteile aus {{count}} Gigs" }),
      en: plural({ one: "share from {{count}} gig", other: "shares from {{count}} gigs" }),
    }),
    fromTours: t({
      de: plural({ one: "aus {{count}} Tour", other: "aus {{count}} Touren" }),
      en: plural({ one: "from {{count}} tour", other: "from {{count}} tours" }),
    }),
    columns: {
      date: t({ de: "Datum", en: "Date" }),
      who: t({ de: "Wer", en: "Who" }),
      what: t({ de: "Anteile", en: "Shares" }),
      amount: t({ de: "Betrag", en: "Amount" }),
      file: t({ de: "Rechnung", en: "Invoice" }),
    },
    checks: financeContent.content.checks,
    paidOut: t({ de: "ausgezahlt", en: "paid out" }),
    tick: insert(t({ de: "{{check}}: {{invoice}}", en: "{{check}}: {{invoice}}" })),
    tickSettled: insert(
      t({ de: "{{check}}, {{label}}: {{invoice}}", en: "{{check}}, {{label}}: {{invoice}}" }),
    ),
    announce: {
      withdrawn: insert(t({ de: "Zurückgezogen: {{invoice}}", en: "Withdrawn: {{invoice}}" })),
      ticked: insert(
        t({ de: "{{check}} abgehakt: {{invoice}}", en: "{{check}} ticked: {{invoice}}" }),
      ),
      cleared: insert(
        t({ de: "{{check}} zurückgenommen: {{invoice}}", en: "{{check}} unticked: {{invoice}}" }),
      ),
      done: insert(t({ de: "Erledigt: {{invoice}}", en: "Done: {{invoice}}" })),
      doneAndGone: insert(
        t({
          de: "Erledigt und aus der Liste genommen: {{invoice}}",
          en: "Done and taken off the list: {{invoice}}",
        }),
      ),
    },
    openFile: insert(t({ de: "Rechnung {{name}} öffnen", en: "Open invoice {{name}}" })),
    shares: insert(
      t({ de: "Anteile der Rechnung von {{name}}", en: "Shares on {{name}}'s invoice" }),
    ),
  },
} satisfies Dictionary;
