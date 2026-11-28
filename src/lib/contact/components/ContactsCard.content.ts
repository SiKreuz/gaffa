import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "ContactsCard",
  content: {
    contacts: commonContent.content.contacts,
    pick: t({ de: "Kontakt zuordnen", en: "Assign a contact" }),
    assign: t({ de: "Zuordnen", en: "Assign" }),
    remove: insert(t({ de: "{{name}} entfernen", en: "Remove {{name}}" })),
    removeHint: t({
      de: "Entfernen löst nur die Zuordnung; der Kontakt bleibt unter Kontakte.",
      en: "Removing only drops the assignment; the contact stays under Contacts.",
    }),
    call: insert(t({ de: "{{name}} anrufen", en: "Call {{name}}" })),
    write: insert(t({ de: "{{name}} schreiben", en: "Email {{name}}" })),
    empty: {
      venue: t({
        de: "Noch keine Kontakte für diese Venue.",
        en: "No contacts for this venue yet.",
      }),
      act: t({ de: "Noch keine Kontakte für diese Band.", en: "No contacts for this band yet." }),
      festival: t({
        de: "Noch keine Kontakte für dieses Festival.",
        en: "No contacts for this festival yet.",
      }),
    },
    inherited: {
      venue: t({
        de: "Gigs bei dieser Venue übernehmen die Kontakte mit ihren Rollen.",
        en: "Gigs at this venue take over these contacts with their roles.",
      }),
      act: t({
        de: "Gigs als Support dieser Band übernehmen die Kontakte mit ihren Rollen.",
        en: "Gigs supporting this band take over these contacts with their roles.",
      }),
      festival: t({
        de: "Gigs und Anfragen bei diesem Festival übernehmen die Kontakte mit ihren Rollen.",
        en: "Gigs and requests at this festival take over these contacts with their roles.",
      }),
    },
  },
} satisfies Dictionary;
