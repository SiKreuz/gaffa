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
      de: "Booking sieht das unter Aufgaben. Ist es kurzfristig, ruf bitte zusätzlich an. Du bleibst eingetragen, bis die Band es ändert.",
      en: "Booking sees this under Tasks. If it's short notice, please call as well. You stay assigned until the band changes it.",
    }),
    takeBack: t({ de: "Ich kann doch", en: "I can make it after all" }),
  },
} satisfies Dictionary;
