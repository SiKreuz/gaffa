import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

const {
  more,
  gigs,
  rehearsals,
  calendar,
  finances,
  tasks,
  booking,
  tours,
  cars,
  songs,
  venues,
  acts,
  festivals,
  contacts,
  organisation,
  library,
  connections,
  settings,
  users,
  signOut,
} = navigationContent.content;

export default {
  key: "MorePage",
  content: {
    title: more,
    appearance: t({ de: "Darstellung & Sprache", en: "Appearance & language" }),
    systemHint: t({
      de: "System folgt der Einstellung des Geräts.",
      en: "System follows your device's setting.",
    }),
    morePages: t({ de: "Weitere Seiten", en: "More pages" }),
    pages: {
      gigs,
      rehearsals,
      calendar,
      finances,
      tasks,
      booking,
      tours,
      cars,
      songs,
      venues,
      acts,
      festivals,
      contacts,
      connections,
      settings,
      users,
    },
    organisation,
    library,
    signOut,
  },
} satisfies Dictionary;
