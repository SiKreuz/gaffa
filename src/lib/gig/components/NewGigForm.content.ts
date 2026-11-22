import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";

export default {
  key: "NewGigForm",
  content: {
    when: t({ de: "Wann?", en: "When?" }),
    where: t({ de: "Wo?", en: "Where?" }),
    newVenue: t({
      de: "Neue Venue – Adresse kannst du später ergänzen.",
      en: "New venue – you can add the address later.",
    }),
    venue: t({ de: "Venue", en: "Venue" }),
    name: commonContent.content.name,
    nameHint: t({
      de: "Optional – sonst wird der Venue-Name verwendet.",
      en: "Optional – the venue name is used otherwise.",
    }),
    namePlaceholder: t({ de: "z. B. Release-Show", en: "e.g. release show" }),
    stage: t({ de: "Stand", en: "Stage" }),
    requested: t({ de: "Angefragt", en: "Requested" }),
    requestedDescription: t({
      de: "Venue oder Band muss noch zusagen",
      en: "The venue or band still has to agree",
    }),
    requestedHint: t({
      de: plural({
        one: "Nachfassen ist in einer Woche fällig. Discord postet nichts.",
        other: "Nachfassen ist in {{count}} Wochen fällig. Discord postet nichts.",
      }),
      en: plural({
        one: "Following up is due in one week. Discord posts nothing.",
        other: "Following up is due in {{count}} weeks. Discord posts nothing.",
      }),
    }),
    request: t({ de: "Angebot", en: "Offer" }),
    requestDescription: t({ de: "Band muss noch zusagen", en: "The band still has to agree" }),
    confirmed: t({ de: "Schon fest", en: "Already agreed" }),
    confirmedDescription: t({ de: "Zugesagt", en: "Confirmed" }),
    answerBy: t({ de: "Band antwortet bis", en: "Band answers by" }),
    answerDaysHint: t({
      de: plural({
        one: "In einem Tag. Höchstens bis zum Gig-Tag.",
        other: "In {{count}} Tagen. Höchstens bis zum Gig-Tag.",
      }),
      en: plural({
        one: "In one day. At most the gig day.",
        other: "In {{count}} days. At most the gig day.",
      }),
    }),
    optional: t({ de: "Optional.", en: "Optional." }),
    discordAsks: t({
      de: "Discord fragt die Band nach dem Anlegen.",
      en: "Discord asks the band once the gig is created.",
    }),
    discordReminds: t({
      de: plural({
        one: "Discord fragt die Band nach dem Anlegen und erinnert einen Tag vor dem Datum an offene Antworten.",
        other:
          "Discord fragt die Band nach dem Anlegen und erinnert {{count}} Tage vor dem Datum an offene Antworten.",
      }),
      en: plural({
        one: "Discord asks the band once the gig is created and reminds open answers one day before the date.",
        other:
          "Discord asks the band once the gig is created and reminds open answers {{count}} days before the date.",
      }),
    }),
    confirmedHint: t({
      de: "Der Gig wird direkt als bestätigt angelegt. Discord fragt nicht nach.",
      en: "The gig is created as confirmed right away. Discord doesn't ask.",
    }),
    cancel: commonContent.content.cancel,
    createRequest: t({ de: "Angebot anlegen", en: "Create offer" }),
    createRequested: t({ de: "Anfrage anlegen", en: "Create request" }),
    create: t({ de: "Gig anlegen", en: "Create gig" }),
  },
} satisfies Dictionary;
