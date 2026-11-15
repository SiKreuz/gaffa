import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "AnswerByForm",
  content: {
    label: t({ de: "Band antwortet bis", en: "Band answers by" }),
    plusThreeDays: t({ de: "+3 Tage", en: "+3 days" }),
    plusWeek: t({ de: "+1 Woche", en: "+1 week" }),
    noDate: t({ de: "Kein Datum", en: "No date" }),
    hint: insert(
      t({
        de: "Höchstens bis zum Gig-Tag ({{date}}). Ein neues Datum plant die Discord-Erinnerung neu.",
        en: "At most the gig day ({{date}}). A new date reschedules the Discord reminder.",
      }),
    ),
    cancel: commonContent.content.cancel,
    save: commonContent.content.save,
  },
} satisfies Dictionary;
