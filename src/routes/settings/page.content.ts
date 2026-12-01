import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import BandDocumentsCardContent from "#lib/attachment/components/BandDocumentsCard.content.js";
import commonContent from "#lib/common.content.js";
import DiscordCardContent from "#lib/discord/components/DiscordCard.content.js";
import navigationContent from "#lib/navigation.content.js";
import BrandingCardContent from "#lib/settings/components/BrandingCard.content.js";
import FinanceSettingsCardContent from "#lib/settings/components/FinanceSettingsCard.content.js";
import RequestsCardContent from "#lib/settings/components/RequestsCard.content.js";

export default {
  key: "SettingsPage",
  content: {
    title: navigationContent.content.settings,
    pageTitle: t({ de: "Einstellungen · Gaffa", en: "Settings · Gaffa" }),
    band: t({ de: "Band", en: "Band" }),
    bandDescription: t({
      de: "Von hier aus starten alle Fahrten.",
      en: "Every trip starts here.",
    }),
    fuel: t({ de: "Spritpreise", en: "Fuel prices" }),
    branding: BrandingCardContent.content.title,
    bandDocuments: BandDocumentsCardContent.content.title,
    finance: FinanceSettingsCardContent.content.title,
    requests: RequestsCardContent.content.title,
    discord: DiscordCardContent.content.title,
    fuelDescription: t({
      de: "Für die Fahrtkosten, wenn ein Gig keine eigenen Preise hat.",
      en: "For the travel cost when a gig has no prices of its own.",
    }),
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
