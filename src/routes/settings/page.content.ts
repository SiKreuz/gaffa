import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "SettingsPage",
  content: {
    title: navigationContent.content.settings,
    pageTitle: t({ de: "Einstellungen · Gaffa", en: "Settings · Gaffa" }),
    band: t({ de: "Band", en: "Band" }),
    bandDescription: t({
      de: "Standardwerte – pro Gig anpassbar.",
      en: "Defaults – adjustable per gig.",
    }),
    homeAddress: t({ de: "Startadresse (Proberaum)", en: "Start address (rehearsal room)" }),
    homeAddressHint: t({
      de: "Von hier aus wird die Route zur Venue berechnet.",
      en: "The route to the venue is calculated from here.",
    }),
    homeAddressPlaceholder: t({ de: "Straße, PLZ Ort", en: "Street, postcode, city" }),
    dieselPrice: t({ de: "Diesel (€/l)", en: "Diesel (€/l)" }),
    petrolPrice: t({ de: "Benzin (€/l)", en: "Petrol (€/l)" }),
    checklist: commonContent.content.checklist,
    checklistDescription: t({
      de: "Aufgaben, die jeder neue Gig bekommt.",
      en: "Tasks every new gig gets.",
    }),
    editTemplate: t({ de: "Vorlage bearbeiten", en: "Edit template" }),
  },
} satisfies Dictionary;
