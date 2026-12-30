import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import rehearsalContent from "../rehearsal.content";

const { start, end, place, note, weekdayLabel, until, untilHint } = rehearsalContent.content;

export default {
  key: "RehearsalSeriesEditFields",
  content: {
    weekdayLabel,
    weekday: enumsContent.content.weekday,
    weekdayMoves: t({
      de: "Ein anderer Wochentag verschiebt die folgenden Termine; ihre Antworten beginnen neu.",
      en: "Another weekday moves the following dates; their answers start over.",
    }),
    start,
    end,
    until,
    untilHint,
    place,
    note,
    appliesFollowing: t({
      de: "Gilt für diesen und alle folgenden Termine. Frühere Termine und einzeln geänderte bleiben, wie sie sind.",
      en: "Applies to this and all following dates. Earlier dates and those changed on their own stay as they are.",
    }),
    answersKept: t({
      de: "Bereits gegebene Antworten bleiben erhalten.",
      en: "Answers already given are kept.",
    }),
  },
} satisfies Dictionary;
