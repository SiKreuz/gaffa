import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "SettingsPage",
  content: {
    title: navigationContent.content.settings,
    pageTitle: t({ de: "Einstellungen · Gaffa", en: "Settings · Gaffa" }),
    name: commonContent.content.name,
    carPlaceholder: t({ de: "z. B. Bandbus", en: "e.g. band van" }),
    fuel: t({ de: "Kraftstoff", en: "Fuel" }),
    fuelType: enumsContent.content.fuelType,
    consumption: t({ de: "Verbrauch (l/100 km)", en: "Consumption (l/100 km)" }),
    seats: t({ de: "Sitze", en: "Seats" }),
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
    cars: t({ de: "Autos", en: "Cars" }),
    carsDescription: t({
      de: "Pro Gig wählst du aus, welche Autos fahren.",
      en: "For each gig you choose which cars drive.",
    }),
    deleteCar: insert(t({ de: "Auto „{{name}}“ löschen?", en: "Delete the car “{{name}}”?" })),
    noCars: t({ de: "Noch keine Autos angelegt.", en: "No cars yet." }),
    createCar: t({ de: "Auto anlegen", en: "Create car" }),
    addCar: t({ de: "Auto hinzufügen", en: "Add car" }),
    delete: commonContent.content.delete,
    cancel: commonContent.content.cancel,
  },
} satisfies Dictionary;
