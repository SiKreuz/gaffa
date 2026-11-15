import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import rehearsalContent from "../rehearsal.content";

const { start, end, place, note, every, weekdayLabel, until, untilHint } = rehearsalContent.content;

export default {
  key: "RehearsalSeriesFields",
  content: {
    weekdayLabel,
    weekday: enumsContent.content.weekday,
    from: t({ de: "Ab", en: "From" }),
    until,
    untilHint,
    start,
    end,
    place,
    note,
    every,
    endlessSummary: insert(
      t({ de: "{{every}} ab {{from}}, ohne Ende", en: "{{every}} from {{from}}, no end" }),
    ),
    boundedSummary: insert(
      t({
        de: "{{every}} ab {{from}} bis {{until}}",
        en: "{{every}} from {{from}} until {{until}}",
      }),
    ),
    more: t({ de: "…", en: "…" }),
    horizonNote: t({
      de: "Termine erscheinen jeweils 3 Monate im Voraus.",
      en: "Dates appear 3 months ahead.",
    }),
  },
} satisfies Dictionary;
