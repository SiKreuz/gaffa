import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";

export default {
  key: "ContactList",
  content: {
    search: t({ de: "Kontakte durchsuchen", en: "Search contacts" }),
    searchPlaceholder: t({ de: "Name, E-Mail, Venue …", en: "Name, email, venue …" }),
    filterLabel: t({ de: "Kontakte filtern", en: "Filter contacts" }),
    filter: {
      all: t({ de: "Alle", en: "All" }),
      venue: t({ de: "Venues", en: "Venues" }),
      act: t({ de: "Bands", en: "Bands" }),
      festival: t({ de: "Festivals", en: "Festivals" }),
      none: t({ de: "Ohne Zuordnung", en: "Unassigned" }),
    },
    unassigned: t({ de: "nicht zugeordnet", en: "not assigned" }),
    empty: t({ de: "Noch keine Kontakte.", en: "No contacts yet." }),
    noMatch: t({ de: "Keine Kontakte gefunden.", en: "No contacts found." }),
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
