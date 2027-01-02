import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "CrewDropOut",
  content: {
    assigned: t({ de: "Du machst die Tontechnik", en: "You run the sound" }),
    hint: t({
      de: "Ist etwas dazwischengekommen? Dann sag der Band hier Bescheid.",
      en: "Did something come up? Let the band know here.",
    }),
    dropOut: t({ de: "Ich kann doch nicht", en: "I can't make it" }),
    out: t({ de: "Du hast gesagt, dass du nicht kannst", en: "You said you can't make it" }),
    outHint: t({
      de: "Die Band weiß Bescheid. Du bleibst eingetragen, bis sie es ändert.",
      en: "The band knows. You stay assigned until they change it.",
    }),
    takeBack: t({ de: "Ich kann doch", en: "I can make it after all" }),
  },
} satisfies Dictionary;
