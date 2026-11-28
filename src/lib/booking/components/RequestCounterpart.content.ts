import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

export default {
  key: "RequestCounterpart",
  content: {
    dateOpen: t({ de: "Termin: Tag offen", en: "Date: day open" }),
    dateOpenHint: t({
      de: "Kein Datum nötig. Sagt das Festival zu, wählt ihr die angebotenen Tage; jeder Tag wird ein eigenes Angebot.",
      en: "No date needed. When the festival says yes, you pick the offered days; each day becomes its own offer.",
    }),
    act: t({ de: "Band", en: "Band" }),
    venue: t({ de: "Venue", en: "Venue" }),
    festival: t({ de: "Festival", en: "Festival" }),
    venueOptional: t({ de: "Venue (optional)", en: "Venue (optional)" }),
    venueOptionalHint: t({
      de: "Gilt für alle Termine. Leer lassen, wenn sie noch nicht feststeht oder je Termin anders ist.",
      en: "Applies to every date. Leave it empty if it isn't fixed yet or differs per date.",
    }),
    contact: t({ de: "Angefragt bei", en: "Contact asked" }),
    infoAddress: t({ de: "Info-Adresse", en: "General address" }),
    contactSearch: t({ de: "Kontakt suchen …", en: "Search contacts …" }),
    contactEmpty: t({ de: "Kein Kontakt gefunden.", en: "No contact found." }),
    contactTitle: t({ de: "Kontakt wählen", en: "Choose a contact" }),
    contactClear: t({ de: "Info-Adresse nehmen", en: "Use the general address" }),
    close: commonContent.content.close,
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
