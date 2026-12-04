import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "../gig.content";

export default {
  key: "CloseGigButton",
  content: {
    decline: {
      trigger: t({ de: "Ablehnen", en: "Decline" }),
      question: t({ de: "Gig ablehnen?", en: "Decline this gig?" }),
      hint: t({
        de: "Der Gig verschwindet aus den Kalendern und aus der Gig-Liste. Unter dem Filter „Abgelehnt“ findest du ihn wieder.",
        en: "The gig disappears from the calendars and from the gig list. You can find it again under the “Declined” filter.",
      }),
      submit: t({ de: "Gig ablehnen", en: "Decline gig" }),
    },
    cancel: {
      trigger: gigContent.content.cancelGig,
      question: t({ de: "Gig absagen?", en: "Cancel this gig?" }),
      hint: t({
        de: "Der Termin bleibt in allen Kalendern, durchgestrichen als abgesagt. Die Antworten der Band werden geschlossen.",
        en: "The date stays in every calendar, struck through as cancelled. The band's answers are closed.",
      }),
      submit: t({ de: "Gig absagen", en: "Cancel gig" }),
    },
    reason: t({ de: "Grund (optional)", en: "Reason (optional)" }),
    back: t({ de: "Zurück", en: "Back" }),
  },
} satisfies Dictionary;
