import { plural, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "AddressPicker",
  content: {
    placeholder: t({ de: "Adresse suchen …", en: "Search an address …" }),
    search: t({ de: "Straße, Ort oder Name des Orts", en: "Street, town or name of the place" }),
    title: t({ de: "Adresse wählen", en: "Choose an address" }),
    short: t({ de: "Mindestens drei Zeichen eingeben.", en: "Type at least three characters." }),
    searching: t({ de: "Sucht …", en: "Searching …" }),
    empty: t({ de: "Keine Adresse gefunden.", en: "No address found." }),
    found: t({
      de: plural({ one: "{{count}} Adresse gefunden", other: "{{count}} Adressen gefunden" }),
      en: plural({ one: "{{count}} address found", other: "{{count}} addresses found" }),
    }),
    unavailable: t({
      de: "Die Adresssuche ist gerade nicht erreichbar. Versuch es gleich noch mal.",
      en: "The address search can't be reached right now. Try again in a moment.",
    }),
    close: commonContent.content.close,
    clear: t({ de: "Adresse entfernen", en: "Remove address" }),
    poweredBy: t({ de: "Powered by", en: "Powered by" }),
    geoapify: t({ de: "Geoapify", en: "Geoapify" }),
    osm: t({ de: "© OpenStreetMap-Mitwirkende", en: "© OpenStreetMap contributors" }),
  },
} satisfies Dictionary;
