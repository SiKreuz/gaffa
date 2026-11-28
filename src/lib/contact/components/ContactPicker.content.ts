import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import enumsContent from "#lib/enums.content.js";

export default {
  key: "ContactPicker",
  content: {
    placeholder: t({ de: "Kontakt wählen …", en: "Choose a contact …" }),
    search: t({ de: "Kontakt suchen …", en: "Search contacts …" }),
    empty: t({ de: "Kein Kontakt gefunden.", en: "No contact found." }),
    title: t({ de: "Kontakt wählen", en: "Choose a contact" }),
    createLabel: insert(
      t({
        de: "„{{query}}“ als neuen Kontakt anlegen",
        en: "Create “{{query}}” as a new contact",
      }),
    ),
    createTitle: t({ de: "Neuer Kontakt", en: "New contact" }),
    createHint: t({
      de: "Rollen und Notizen ergänzt du auf der Seite des Kontakts.",
      en: "Add roles and notes on the contact's page.",
    }),
    phone: commonContent.content.phone,
    email: t({ de: "E-Mail", en: "Email" }),
    contactRole: enumsContent.content.contactRole,
  },
} satisfies Dictionary;
