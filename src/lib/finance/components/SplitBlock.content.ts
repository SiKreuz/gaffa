import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "SplitBlock",
  content: {
    title: t({ de: "Aufteilung (Vorschau)", en: "Split (preview)" }),
    profit: t({ de: "Gewinn", en: "Profit" }),
    bandCut: insert(t({ de: "Bandanteil {{percent}} %", en: "Band cut {{percent}} %" })),
    bandCutAfterEngineer: insert(
      t({
        de: "Bandanteil {{percent}} % nach Tontechnik",
        en: "Band cut {{percent}} % after sound engineer",
      }),
    ),
    pool: t({ de: "zu verteilen", en: "to share" }),
    shares: t({ de: "Anteile", en: "Shares" }),
    member: t({ de: "Mitglied", en: "Member" }),
    engineer: t({ de: "Tontechnik", en: "Sound engineer" }),
    minimum: insert(t({ de: "Mindestgage {{amount}}", en: "Minimum {{amount}}" })),
    fixed: insert(t({ de: "festgelegt {{amount}}", en: "fixed {{amount}}" })),
    gigsPlayed: insert(
      t({ de: "{{count}} von {{total}} Gigs", en: "{{count}} of {{total}} gigs" }),
    ),
    nobody: t({ de: "Noch niemand ausgewählt", en: "Nobody chosen yet" }),
    shortfall: financeContent.content.shortfall,
    settle: financeContent.content.settle,
  },
} satisfies Dictionary;
