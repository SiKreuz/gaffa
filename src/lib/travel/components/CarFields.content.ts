import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

import travelContent from "../travel.content";

export default {
  key: "CarFields",
  content: {
    name: commonContent.content.name,
    placeholder: t({ de: "z. B. Bandbus", en: "e.g. band van" }),
    fuel: t({ de: "Antrieb", en: "Power source" }),
    fuelType: travelContent.content.fuelType,
    consumption: t({ de: "Verbrauch (l/100 km)", en: "Consumption (l/100 km)" }),
    electricConsumption: t({ de: "Verbrauch (kWh/100 km)", en: "Consumption (kWh/100 km)" }),
    electricityPrice: t({ de: "Strompreis (€/kWh)", en: "Electricity price (€/kWh)" }),
    electricityPriceHint: t({
      de: "Leer lassen, wenn das Laden nichts kostet",
      en: "Leave empty if charging is free",
    }),
    ratePerKm: t({ de: "Km-Pauschale (€/km)", en: "Mileage rate (€/km)" }),
    seats: t({ de: "Sitze", en: "Seats" }),
  },
} satisfies Dictionary;
