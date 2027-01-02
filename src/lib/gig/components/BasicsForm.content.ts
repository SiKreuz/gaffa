import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import enumsContent from "../../enums.content";
import gigContent from "../gig.content";

export default {
  key: "BasicsForm",
  content: {
    title: t({ de: "Name / Event", en: "Name / event" }),
    date: t({ de: "Datum", en: "Date" }),
    dayOpen: t({ de: "Tag offen", en: "Day open" }),
    answerBy: t({ de: "Band antwortet bis", en: "Band answers by" }),
    answerByHint: t({
      de: "Bis dann sollte jede:r im „Dabei?“-Block geantwortet haben.",
      en: "By then everyone should have answered in the “Are you in?” block.",
    }),
    answerByReminder: t({
      de: plural({
        one: "Discord erinnert einen Tag vorher.",
        other: "Discord erinnert {{count}} Tage vorher.",
      }),
      en: plural({
        one: "Discord reminds the day before.",
        other: "Discord reminds {{count}} days before.",
      }),
    }),
    venue: t({ de: "Venue", en: "Venue" }),
    type: commonContent.content.type,
    headliner: t({ de: "Headliner", en: "Headliner" }),
    headlinerDropped: t({
      de: "Beim Speichern verliert der Gig seinen Headliner und dessen Kontakte.",
      en: "Saving removes the headliner and its contacts from the gig.",
    }),
    headlinerHint: t({
      de: "Die Band, für die ihr eröffnet. Ihre Kontakte kommen zum Gig dazu.",
      en: "The band you open for. Its contacts are added to the gig.",
    }),
    festival: t({ de: "Festival", en: "Festival" }),
    festivalDropped: t({
      de: "Beim Speichern verliert der Gig sein Festival und dessen Kontakte.",
      en: "Saving removes the festival and its contacts from the gig.",
    }),
    festivalHint: t({
      de: "Seine Kontakte kommen zum Gig dazu, ohne eigene Venue auch sein Gelände.",
      en: "Its contacts are added to the gig, and its site when the gig has no venue.",
    }),
    tour: t({ de: "Tour", en: "Tour" }),
    tourHint: t({
      de: "Auf Tour fährt ihr von Gig zu Gig statt nach Hause.",
      en: "On tour you drive from gig to gig instead of home.",
    }),
    notes: gigContent.content.notes,
    notesHint: gigContent.content.soundEngineerReads,
    deleteQuestion: t({ de: "Diesen Gig wirklich löschen?", en: "Really delete this gig?" }),
    deleteGig: t({ de: "Gig löschen", en: "Delete gig" }),
    gigType: enumsContent.content.gigType,
  },
} satisfies Dictionary;
