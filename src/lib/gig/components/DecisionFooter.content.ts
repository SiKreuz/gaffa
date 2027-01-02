import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import techContent from "#lib/tech/tech.content.js";

export default {
  key: "DecisionFooter",
  content: {
    withoutEngineer: techContent.content.confirmWithoutEngineer,
    waiting: insert(t({ de: "Noch offen: {{names}}.", en: "Still open: {{names}}." })),
    allIn: t({
      de: "Alle sind dabei. Sag dem Veranstalter zu und bestätige den Gig.",
      en: "Everyone is in. Accept the offer and confirm the gig.",
    }),
    outOne: insert(
      t({
        de: "{{names}} kann nicht. Ablehnen, oder ohne {{names}} spielen und bestätigen.",
        en: "{{names}} can't make it. Decline, or play without {{names}} and confirm.",
      }),
    ),
    outMany: insert(
      t({
        de: "{{names}} können nicht. Ablehnen, oder ohne sie spielen und bestätigen.",
        en: "{{names}} can't make it. Decline, or play without them and confirm.",
      }),
    ),
    reminderPlanned: insert(
      t({ de: "Discord erinnert am {{date}}.", en: "Discord reminds on {{date}}." }),
    ),
    reminderSent: insert(
      t({ de: "Discord hat am {{date}} erinnert.", en: "Discord reminded on {{date}}." }),
    ),
    confirm: t({ de: "Bestätigen", en: "Confirm" }),
    confirmGig: t({ de: "Gig bestätigen", en: "Confirm gig" }),
  },
} satisfies Dictionary;
