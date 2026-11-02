import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "NextGigCard",
  content: {
    heading: t({ de: "Nächster Gig", en: "Next gig" }),
    checklist: commonContent.content.checklist,
    doneOf: insert(t({ de: "{{done}} von {{total}} erledigt", en: "{{done}} of {{total}} done" })),
    upNext: gigContent.content.upNext,
    distance: gigContent.content.distance,
    net: gigContent.content.net,
    daysheet: gigContent.content.daysheet,
    gigType: enumsContent.content.gigType,
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
