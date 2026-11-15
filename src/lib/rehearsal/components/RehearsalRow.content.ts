import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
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
    editRehearsal: insert(
      t({ de: "Probe am {{date}} bearbeiten", en: "Edit rehearsal on {{date}}" }),
    ),
    scope: t({ de: "Was ändern?", en: "What to change?" }),
    onlyThis: t({ de: "Nur diese Probe", en: "Only this rehearsal" }),
    following: t({ de: "Diese und alle folgenden", en: "This and all following" }),
    onlyThisNote: t({
      de: "Nur dieser Termin ändert sich. Spätere Änderungen an der Serie lassen ihn aus.",
      en: "Only this date changes. Later changes to the series leave it alone.",
    }),
    saveSeries: t({ de: "Serie speichern", en: "Save series" }),
    cancelRehearsal: t({ de: "Probe absagen", en: "Call off rehearsal" }),
    reinstate: t({ de: "Wieder ansetzen", en: "Reinstate" }),
    delete: commonContent.content.delete,
    confirmDelete: insert(
      t({ de: "Probe am {{date}} löschen?", en: "Delete the rehearsal on {{date}}?" }),
    ),
  },
} satisfies Dictionary;
