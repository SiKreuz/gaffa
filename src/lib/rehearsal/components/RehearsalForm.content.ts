import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "RehearsalForm",
  content: {
    newRehearsal: t({ de: "Neue Probe", en: "New rehearsal" }),
    newMultiDay: t({ de: "Neue mehrtägige Probe", en: "New multi-day rehearsal" }),
    newSeries: t({ de: "Neue Proben", en: "New rehearsals" }),
    kind: t({ de: "Art", en: "Kind" }),
    single: t({ de: "Einzeln", en: "Once" }),
    multiDay: t({ de: "Mehrtägig", en: "Multi-day" }),
    weekly: t({ de: "Wöchentlich", en: "Weekly" }),
  },
} satisfies Dictionary;
