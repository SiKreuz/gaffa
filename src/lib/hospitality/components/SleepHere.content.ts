import { t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "SleepHere",
  content: {
    join: t({ de: "Hier schlafen", en: "Sleep here" }),
    switch: t({ de: "Hierher wechseln", en: "Move here" }),
    full: t({ de: "Voll", en: "Full" }),
    mine: t({ de: "Du schläfst hier", en: "You sleep here" }),
    leave: t({ de: "Austragen", en: "Leave" }),
  },
} satisfies Dictionary;
