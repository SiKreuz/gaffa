import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

import gigContent from "#lib/gig/gig.content.js";

export default {
  key: "ActPage",
  content: {
    allActs: t({ de: "Alle Bands", en: "All bands" }),
    deleteAct: t({ de: "Band löschen", en: "Delete band" }),
    deleteConfirm: t({
      de: "Band löschen? Ihre Kontakte bleiben unter Kontakte. Sie wird aus allen Line-ups entfernt. Die Gigs bleiben, verlieren aber ihren Headliner; offene Anfragen an die Band zählen dann als Anfragen an die Venue.",
      en: "Delete this band? Its contacts stay under Contacts. It is removed from every line-up. The gigs stay but lose their headliner; open requests to the band then count as requests to the venue.",
    }),
    headlined: insert(
      t({ de: "Wir als Support · {{count}}", en: "We supported them · {{count}}" }),
    ),
    supported: insert(
      t({ de: "Bei uns als Support · {{count}}", en: "They supported us · {{count}}" }),
    ),
    venueOpen: gigContent.content.venueOpen,
  },
} satisfies Dictionary;
