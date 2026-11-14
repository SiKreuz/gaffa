import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../common.content";

export default {
  key: "rehearsal",
  content: {
    start: t({ de: "Beginn", en: "Start" }),
    end: t({ de: "Ende", en: "End" }),
    place: t({ de: "Ort", en: "Place" }),
    note: commonContent.content.note,
    rehearsal: t({ de: "Probe", en: "Rehearsal" }),
    rehearsalCount: t({
      de: plural({ one: "{{count}} Probe", other: "{{count}} Proben" }),
      en: plural({ one: "{{count}} rehearsal", other: "{{count}} rehearsals" }),
    }),
  },
} satisfies Dictionary;
