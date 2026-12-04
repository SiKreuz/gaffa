import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "GigRow",
  content: {
    awaitingAnswer: t({ de: "Antwort offen", en: "Answer pending" }),
    inCount: insert(t({ de: "{{yes}} von {{total}} dabei", en: "{{yes}} of {{total}} in" })),
    allIn: t({ de: "alle dabei", en: "everyone in" }),
    distance: gigContent.content.distance,
    net: gigContent.content.net,
    overdueTasks: t({
      de: plural({ one: "{{count}} Aufgabe überfällig", other: "{{count}} Aufgaben überfällig" }),
      en: plural({ one: "{{count}} task overdue", other: "{{count}} tasks overdue" }),
    }),
    dueSoonTasks: t({
      de: plural({ one: "{{count}} Aufgabe bald fällig", other: "{{count}} Aufgaben bald fällig" }),
      en: plural({ one: "{{count}} task due soon", other: "{{count}} tasks due soon" }),
    }),
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
