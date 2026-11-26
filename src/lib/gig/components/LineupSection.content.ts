import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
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
    name: commonContent.content.name,
    stageTime: t({ de: "Spielzeit", en: "Stage time" }),
    newAct: t({
      de: "Neue Band – Link und Kontakte ergänzt du auf ihrer Seite.",
      en: "New band – add its link and contacts on its page.",
    }),
  },
} satisfies Dictionary;
