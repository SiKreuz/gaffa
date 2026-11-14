import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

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
    tasks: gigContent.content.tasks,
    overdue: navigationContent.content.overdue,
    dueSoon: t({ de: "bald fällig", en: "due soon" }),
    rsvpAnswer: enumsContent.content.rsvpAnswer,
    timetableKind: enumsContent.content.timetableKind,
  },
} satisfies Dictionary;
