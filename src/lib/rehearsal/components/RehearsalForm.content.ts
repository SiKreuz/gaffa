import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RehearsalForm",
  content: {
    newRehearsal: t({ de: "Neue Probe", en: "New rehearsal" }),
    newSeries: t({ de: "Neue Proben", en: "New rehearsals" }),
    repeat: t({ de: "Wiederholung", en: "Repeat" }),
    single: t({ de: "Einzeln", en: "Once" }),
    weekly: t({ de: "Wöchentlich", en: "Weekly" }),
  },
} satisfies Dictionary;
