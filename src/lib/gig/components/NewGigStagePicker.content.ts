import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "NewGigStagePicker",
  content: {
    legend: t({ de: "Wie weit ist es?", en: "How far along is it?" }),
    stage: {
      requested: t({ de: "Anfrage", en: "Request" }),
      pending: t({ de: "Angebot", en: "Offer" }),
      confirmed: t({ de: "Schon fest", en: "Already agreed" }),
    },
    description: {
      requested: t({
        de: "Wir fragen an. Die Gegenseite muss noch zusagen.",
        en: "We ask. The other side still has to agree.",
      }),
      pending: t({
        de: "Die Gegenseite hat zugesagt. Die Band entscheidet.",
        en: "The other side agreed. The band decides.",
      }),
      confirmed: t({ de: "Alle haben zugesagt.", en: "Everyone agreed." }),
    },
  },
} satisfies Dictionary;
