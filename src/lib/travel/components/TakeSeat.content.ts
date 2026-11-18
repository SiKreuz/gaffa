import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "TakeSeat",
  content: {
    join: t({ de: "Mitfahren", en: "Ride along" }),
    switch: t({ de: "Hierher wechseln", en: "Move here" }),
    full: t({ de: "Voll", en: "Full" }),
    mine: t({ de: "Du fährst mit", en: "You ride here" }),
    leave: t({ de: "Aussteigen", en: "Get out" }),
  },
} satisfies Dictionary;
