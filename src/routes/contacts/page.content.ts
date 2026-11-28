import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";
import navigationContent from "#lib/navigation.content.js";

export default {
  key: "ContactsPage",
  content: {
    title: navigationContent.content.contacts,
    subtitle: t({
      de: "Alle Ansprechpartner an einem Ort, zugeordnet zu Venues und Bands.",
      en: "Everyone you deal with in one place, assigned to venues and bands.",
    }),
    newContact: t({ de: "Neuer Kontakt", en: "New contact" }),
    cancel: commonContent.content.cancel,
    create: commonContent.content.create,
  },
} satisfies Dictionary;
