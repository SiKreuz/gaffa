import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "../../common.content";
import venueContent from "../venue.content";

export default {
  key: "VenueContactsCard",
  content: {
    contacts: t({ de: "Kontakte", en: "Contacts" }),
    newContact: t({ de: "Neuer Kontakt", en: "New contact" }),
    call: insert(t({ de: "{{name}} anrufen", en: "Call {{name}}" })),
    write: insert(t({ de: "{{name}} schreiben", en: "Email {{name}}" })),
    empty: t({
      de: "Noch keine Kontakte für diese Venue.",
      en: "No contacts for this venue yet.",
    }),
    inherited: t({
      de: "Gigs bei dieser Venue übernehmen die Kontakte mit ihren Rollen.",
      en: "Gigs at this venue take over these contacts with their roles.",
    }),
    cancel: commonContent.content.cancel,
    create: venueContent.content.create,
  },
} satisfies Dictionary;
