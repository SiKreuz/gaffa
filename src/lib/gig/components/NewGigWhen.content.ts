import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "NewGigWhen",
  content: {
    when: t({ de: "Wann?", en: "When?" }),
    name: commonContent.content.name,
    nameHint: {
      venue: t({
        de: "Optional – sonst heißt der Gig wie die Venue.",
        en: "Optional – the venue name is used otherwise.",
      }),
      act: insert(
        t({
          de: "Optional – sonst heißt der Gig „Support {{band}}“.",
          en: "Optional – the gig is called “Support {{band}}” otherwise.",
        }),
      ),
      festival: t({
        de: "Optional – sonst heißt der Gig wie das Festival.",
        en: "Optional – the festival name is used otherwise.",
      }),
    },
    band: t({ de: "Band", en: "Band" }),
    tour: t({ de: "Tour", en: "Tour" }),
    optional: t({ de: "Optional.", en: "Optional." }),
    pastHint: t({
      de: "Ein Datum in der Vergangenheit trägt einen schon gespielten Gig nach.",
      en: "A date in the past records a gig that was already played.",
    }),
  },
} satisfies Dictionary;
