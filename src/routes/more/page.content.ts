import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import navigationContent from "#lib/navigation.content.js";

const { more, booking, rehearsals, settings, songs, tours, users, signOut, venues } =
  navigationContent.content;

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
    booking,
    tours,
    venues,
    rehearsals,
    songs,
    settings,
    users,
    signOut,
  },
} satisfies Dictionary;
