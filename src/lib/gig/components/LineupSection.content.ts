import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

import gigContent from "../gig.content";

export default {
  key: "LineupSection",
  content: {
    title: gigContent.content.lineup,
    linkTo: insert(t({ de: "Link zu {{name}}", en: "Link to {{name}}" })),
    sharesBackline: t({ de: "teilt Backline", en: "shares backline" }),
    sharesBacklineWithUs: t({ de: "Teilt Backline mit uns", en: "Shares backline with us" }),
    addAct: t({ de: "Band hinzufügen", en: "Add band" }),
    headliner: enumsContent.content.gigType.headliner,
    us: t({ de: "wir", en: "us" }),
    band: t({ de: "Band", en: "Band" }),
    stageTime: t({ de: "Spielzeit", en: "Stage time" }),
    fee: t({ de: "Gage (€)", en: "Fee (€)" }),
    feeHint: t({ de: "0,00 €", en: "€0.00" }),
    feeOf: insert(t({ de: "Gage {{amount}}", en: "fee {{amount}}" })),
  },
} satisfies Dictionary;
