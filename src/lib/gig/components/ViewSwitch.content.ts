import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "ViewSwitch",
  content: {
    view: t({ de: "Ansicht", en: "View" }),
    list: t({ de: "Liste", en: "List" }),
    calendar: t({ de: "Kalender", en: "Calendar" }),
  },
} satisfies Dictionary;
