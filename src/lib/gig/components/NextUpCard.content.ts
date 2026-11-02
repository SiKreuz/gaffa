import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "NextUpCard",
  content: {
    upNext: gigContent.content.upNext,
    fixed: t({ de: "fest", en: "fixed" }),
    timetableKind: enumsContent.content.timetableKind,
    inDuration: insert(t({ de: "in {{duration}}", en: "in {{duration}}" })),
    navigation: t({ de: "Navigation", en: "Directions" }),
    call: insert(t({ de: "{{name}} anrufen", en: "Call {{name}}" })),
  },
} satisfies Dictionary;
