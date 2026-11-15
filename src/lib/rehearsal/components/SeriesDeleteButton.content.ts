import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import rehearsalContent from "../rehearsal.content";

export default {
  key: "SeriesDeleteButton",
  content: {
    delete: commonContent.content.delete,
    cancel: commonContent.content.cancel,
    title: t({ de: "Probe löschen?", en: "Delete rehearsal?" }),
    belongsTo: insert(
      t({
        de: "{{when}} gehört zur Serie „{{series}}“.",
        en: "{{when}} belongs to the series “{{series}}”.",
      }),
    ),
    every: rehearsalContent.content.every,
    scope: t({ de: "Was löschen?", en: "What to delete?" }),
    onlyThis: t({ de: "Nur diese Probe", en: "Only this rehearsal" }),
    onlyThisHint: t({ de: "Die anderen Termine bleiben.", en: "The other dates stay." }),
    following: t({ de: "Diese und alle folgenden", en: "This and all following" }),
    followingHint: insert(
      t({
        de: "Die Serie endet am {{date}}. Frühere Proben bleiben.",
        en: "The series ends on {{date}}. Earlier rehearsals stay.",
      }),
    ),
  },
} satisfies Dictionary;
