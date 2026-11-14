import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import rehearsalContent from "../rehearsal.content";

const { start, end, place, note } = rehearsalContent.content;

export default {
  key: "RehearsalFields",
  content: {
    date: t({ de: "Datum", en: "Date" }),
    start,
    end,
    place,
    note,
  },
} satisfies Dictionary;
