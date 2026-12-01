import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "FollowUpForm",
  content: {
    label: t({ de: "Nachfassen am", en: "Follow up on" }),
    inWeeks: t({
      de: plural({ one: "In {{count}} Woche", other: "In {{count}} Wochen" }),
      en: plural({ one: "In {{count}} week", other: "In {{count}} weeks" }),
    }),
    hint: insert(
      t({
        de: "Ab heute, höchstens bis zum Gig-Tag ({{date}}).",
        en: "From today, at most until the gig day ({{date}}).",
      }),
    ),
    cancel: commonContent.content.cancel,
    save: commonContent.content.save,
  },
} satisfies Dictionary;
