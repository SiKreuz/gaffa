import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import techContent from "#lib/tech/tech.content.js";

export default {
  key: "VenueYesDialog",
  content: {
    withoutEngineer: techContent.content.confirmWithoutEngineer,
    furtherDaysWithoutEngineer: t({
      de: "Für die weiteren Tage ist noch niemand für die Tontechnik eingetragen. Bestätigen geht trotzdem.",
      en: "Nobody is down for the sound on the further days yet. You can confirm anyway.",
    }),
    title: insert(t({ de: "{{venue}} sagt zu", en: "{{venue}} says yes" })),
    legend: t({ de: "Wie geht es weiter?", en: "What happens next?" }),
    daysLegend: t({ de: "Angebotene Tage", en: "Offered days" }),
    pickDay: t({ de: "Mindestens einen Tag wählen.", en: "Choose at least one day." }),
    daysChosen: t({
      de: plural({
        one: "{{count}} Tag · jeder Tag wird ein eigener Gig",
        other: "{{count}} Tage · jeder Tag wird ein eigener Gig",
      }),
      en: plural({
        one: "{{count}} day · each day becomes its own gig",
        other: "{{count}} days · each day becomes its own gig",
      }),
    }),
    confirm: t({ de: "Gig bestätigen", en: "Confirm the gig" }),
    everyoneIn: insert(
      t({ de: "Alle {{count}} haben schon zugesagt.", en: "All {{count}} have said yes." }),
    ),
    yesSoFar: insert(
      t({
        de: "{{yes}} von {{total}} haben zugesagt.",
        en: "{{yes}} of {{total}} have said yes.",
      }),
    ),
    offer: t({ de: "Als Angebot an die Band", en: "Offer it to the band" }),
    offerHint: t({
      de: "Die Band entscheidet wie bei jedem Angebot, mit Antwortfrist.",
      en: "The band decides as with any offer, with an answer-by date.",
    }),
    cancel: commonContent.content.cancel,
    submitConfirm: t({ de: "Bestätigen", en: "Confirm" }),
    submitConfirmWithdrawing: insert(
      t({ de: "Bestätigen und {{count}} zurückziehen", en: "Confirm and withdraw {{count}}" }),
    ),
    submitOffer: t({ de: "Als Angebot an die Band", en: "Offer it to the band" }),
    submitOfferWithdrawing: insert(
      t({
        de: "Als Angebot an die Band und {{count}} zurückziehen",
        en: "Offer it to the band and withdraw {{count}}",
      }),
    ),
  },
} satisfies Dictionary;
