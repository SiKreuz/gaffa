import { insert, plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import hospitalityContent from "../hospitality.content";

export default {
  key: "AccommodationSection",
  content: {
    title: commonContent.content.accommodation,
    notNeeded: hospitalityContent.content.notNeeded,
    spotCount: t({
      de: plural({ one: "{{count}} Ort", other: "{{count}} Orte" }),
      en: plural({ one: "{{count}} place", other: "{{count}} places" }),
    }),
    bedCount: t({
      de: plural({ one: "{{count}} Schlafplatz", other: "{{count}} Schlafplätze" }),
      en: plural({ one: "{{count}} bed", other: "{{count}} beds" }),
    }),
    peopleCount: t({
      de: plural({ one: "für {{count}} Person", other: "für {{count}} Leute" }),
      en: plural({ one: "for {{count}} person", other: "for {{count}} people" }),
    }),
    everyonePlaced: t({ de: "Alle haben einen Schlafplatz", en: "Everyone has a place to sleep" }),
    unplaced: insert(t({ de: "Noch ohne Schlafplatz: {{names}}", en: "No place yet: {{names}}" })),
    mySpot: insert(t({ de: "Du schläfst: {{spot}}", en: "You sleep at: {{spot}}" })),
    numbered: hospitalityContent.content.numbered,
    lodgingType: hospitalityContent.content.lodgingType,
  },
} satisfies Dictionary;
