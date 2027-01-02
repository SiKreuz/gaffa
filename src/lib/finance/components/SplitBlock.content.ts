import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import financeContent from "../finance.content";

export default {
  key: "SplitBlock",
  content: {
    title: t({ de: "Aufteilung (Vorschau)", en: "Split (preview)" }),
    profit: financeContent.content.profit,
    bandCut: financeContent.content.bandCutPercent,
    bandCutAfterEngineer: financeContent.content.bandCutAfterEngineer,
    pool: t({ de: "zu verteilen", en: "to share" }),
    shares: t({ de: "Anteile", en: "Shares" }),
    member: t({ de: "Mitglied", en: "Member" }),
    engineer: t({ de: "Tontechnik", en: "Sound engineer" }),
    minimum: financeContent.content.minimum,
    fixed: financeContent.content.fixed,
    gigsPlayed: insert(
      t({ de: "{{count}} von {{total}} Gigs", en: "{{count}} of {{total}} gigs" }),
    ),
    nobody: t({ de: "Noch niemand ausgewählt", en: "Nobody chosen yet" }),
    shortfall: financeContent.content.shortfall,
    settle: financeContent.content.settle,
  },
} satisfies Dictionary;
