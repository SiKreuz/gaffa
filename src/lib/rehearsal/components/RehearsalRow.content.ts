import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "../../enums.content";
import rehearsalContent from "../rehearsal.content";

export default {
  key: "RehearsalRow",
  content: {
    cancelled: t({ de: "Abgesagt", en: "Cancelled" }),
    rsvpAnswer: enumsContent.content.rsvpAnswer,
    answers: t({ de: "Antworten", en: "Answers" }),
    open: t({ de: "Offen", en: "Open" }),
    every: rehearsalContent.content.every,
    detached: t({ de: "Einzeln geändert", en: "Changed on its own" }),
    rosterLabel: {
      yes: t({ de: "Zugesagt:", en: "Yes:" }),
      no: t({ de: "Abgesagt:", en: "No:" }),
      open: t({ de: "Offen:", en: "Open:" }),
    },
    reinstate: t({ de: "Wieder ansetzen", en: "Reinstate" }),
    editRehearsal: insert(
      t({ de: "Probe am {{date}} bearbeiten", en: "Edit rehearsal on {{date}}" }),
    ),
  },
} satisfies Dictionary;
