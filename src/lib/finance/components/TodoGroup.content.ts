import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "TodoGroup",
  content: {
    columns: {
      date: t({ de: "Datum", en: "Date" }),
      who: t({ de: "Wer", en: "Who" }),
      what: t({ de: "Was", en: "What" }),
      amount: t({ de: "Betrag", en: "Amount" }),
      receipt: t({ de: "Beleg", en: "Receipt" }),
    },
    checks: financeContent.content.checks,
    settledLabels: financeContent.content.settledLabels,
    steps: insert(t({ de: "{{done}} von {{total}} Schritten", en: "{{done}} of {{total}} steps" })),
    all: t({ de: "alle", en: "all" }),
    tickAll: insert(
      t({
        de: "{{check}}: alle in {{group}} abhaken",
        en: "{{check}}: tick all in {{group}}",
      }),
    ),
    allClear: t({ de: "alle zurücknehmen", en: "untick all" }),
    clearAll: insert(
      t({
        de: "alle zurücknehmen: {{check}} in {{group}}",
        en: "untick all: {{check}} in {{group}}",
      }),
    ),
    clearQuestion: insert(
      t({
        de: "„{{check}}“ bei allen Buchungen in {{group}} zurücknehmen? Wer wann abgehakt hat, geht dabei verloren.",
        en: "Untick “{{check}}” on every entry in {{group}}? Who ticked it and when is lost.",
      }),
    ),
    tick: insert(t({ de: "{{check}}: {{entry}}", en: "{{check}}: {{entry}}" })),
    tickSettled: insert(
      t({ de: "{{check}}, {{label}}: {{entry}}", en: "{{check}}, {{label}}: {{entry}}" }),
    ),
    announce: {
      ticked: insert(t({ de: "{{check}} abgehakt: {{entry}}", en: "{{check}} ticked: {{entry}}" })),
      cleared: insert(
        t({ de: "{{check}} zurückgenommen: {{entry}}", en: "{{check}} unticked: {{entry}}" }),
      ),
      done: insert(t({ de: "Erledigt: {{entry}}", en: "Done: {{entry}}" })),
      doneAndGone: insert(
        t({
          de: "Erledigt und aus der Liste genommen: {{entry}}",
          en: "Done and taken off the list: {{entry}}",
        }),
      ),
      tickedAll: insert(
        t({
          de: "{{check}}: alle in {{group}} abgehakt",
          en: "{{check}}: all in {{group}} ticked",
        }),
      ),
      clearedAll: insert(
        t({
          de: "{{check}}: alle in {{group}} zurückgenommen",
          en: "{{check}}: all in {{group}} unticked",
        }),
      ),
    },
    notNeeded: t({ de: "entfällt", en: "not needed" }),
    dash: t({ de: "–", en: "–" }),
    missing: t({ de: "fehlt", en: "missing" }),
    openReceipt: financeContent.content.openReceipt,
    bandAccount: financeContent.content.bandAccount,
    categories: enumsContent.content.ledgerCategory,
    tourGeneral: t({ de: "Tour allgemein", en: "Tour in general" }),
    band: insert(t({ de: "Band · {{month}}", en: "Band · {{month}}" })),
    entries: insert(t({ de: "Buchungen {{group}}", en: "Entries {{group}}" })),
    zip: t({ de: "ZIP laden", en: "Download ZIP" }),
    zipOf: insert(t({ de: "ZIP laden: {{group}}", en: "Download ZIP: {{group}}" })),
  },
} satisfies Dictionary;
