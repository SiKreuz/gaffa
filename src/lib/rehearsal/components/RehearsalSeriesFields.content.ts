import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import messagesContent from "../../messages.content";
import rehearsalContent from "../rehearsal.content";

const { start, end, place, note, rehearsalCount } = rehearsalContent.content;

export default {
  key: "RehearsalSeriesFields",
  content: {
    weekdayLabel: t({ de: "Wochentag", en: "Weekday" }),
    weekday: enumsContent.content.weekday,
    from: t({ de: "Ab", en: "From" }),
    until: t({ de: "Bis", en: "Until" }),
    start,
    end,
    place,
    note,
    dateCount: rehearsalCount,
    tooMany: messagesContent.content.validation.seriesTooLong,
  },
} satisfies Dictionary;
