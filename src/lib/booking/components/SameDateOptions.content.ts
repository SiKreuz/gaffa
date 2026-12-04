import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SameDateOptions",
  content: {
    title: insert(t({ de: "Weitere Optionen am {{date}}", en: "More options on {{date}}" })),
    titleRange: insert(
      t({ de: "Weitere Optionen im Zeitraum {{range}}", en: "More options during {{range}}" }),
    ),
    footnote: t({
      de: "Sagt eine Seite zu, bietet Gaffa an, die anderen zurückzuziehen.",
      en: "When one side says yes, Gaffa offers to withdraw the others.",
    }),
  },
} satisfies Dictionary;
