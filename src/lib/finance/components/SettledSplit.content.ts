import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import financeContent from "../finance.content";

export default {
  key: "SettledSplit",
  content: {
    settled: enumsContent.content.gigStatus.settled,
    stamp: insert(t({ de: "am {{date}} von {{name}}", en: "on {{date}} by {{name}}" })),
    stampWithoutName: insert(t({ de: "am {{date}}", en: "on {{date}}" })),
    shares: t({ de: "Anteile", en: "Shares" }),
    open: financeContent.content.states.open,
    paid: t({ de: "Bezahlt", en: "Paid" }),
    bandCut: financeContent.content.bandCut,
    shortfall: financeContent.content.shortfall,
    reopen: t({ de: "Wieder öffnen", en: "Reopen" }),
    takeBack: t({ de: "Auszahlung zurücknehmen", en: "Take payout back" }),
    takeBackOf: insert(
      t({ de: "Auszahlung zurücknehmen: {{name}}", en: "Take payout back: {{name}}" }),
    ),
    takeBackQuestion: insert(
      t({
        de: "Auszahlung an {{name}} zurücknehmen? Der Anteil ist dann wieder offen.",
        en: "Take back the payout to {{name}}? The share is open again.",
      }),
    ),
  },
} satisfies Dictionary;
