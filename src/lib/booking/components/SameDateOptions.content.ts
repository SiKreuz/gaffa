import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SameDateOptions",
  content: {
    title: insert(t({ de: "Weitere Optionen am {{date}}", en: "More options on {{date}}" })),
    footnote: t({
      de: "Sagt eine Venue zu, bietet Gaffa an, die anderen zurückzuziehen.",
      en: "When a venue says yes, Gaffa offers to withdraw the others.",
    }),
  },
} satisfies Dictionary;
