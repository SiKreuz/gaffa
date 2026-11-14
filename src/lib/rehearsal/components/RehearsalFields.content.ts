import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "RehearsalFields",
  content: {
    date: t({ de: "Datum", en: "Date" }),
    start: t({ de: "Beginn", en: "Start" }),
    end: t({ de: "Ende", en: "End" }),
    place: t({ de: "Ort", en: "Place" }),
    note: commonContent.content.note,
  },
} satisfies Dictionary;
