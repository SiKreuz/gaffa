import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "GigSummaryBar",
  content: {
    timetableKind: enumsContent.content.timetableKind,
    distance: gigContent.content.distance,
    net: gigContent.content.net,
    agreed: t({ de: "fest vereinbart", en: "agreed" }),
    until: insert(t({ de: "bis {{time}}", en: "until {{time}}" })),
    roundTrip: t({ de: "hin & zurück", en: "there & back" }),
    perPerson: insert(t({ de: "{{amount}} pro Person", en: "{{amount}} per person" })),
  },
} satisfies Dictionary;
