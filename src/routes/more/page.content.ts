import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import enumsContent from "#lib/enums.content.js";
import navigationContent from "#lib/navigation.content.js";

const { more, rehearsals, settings, users, signOut, venues } = navigationContent.content;

export default {
  key: "MorePage",
  content: {
    title: more,
    signedInAs: t({ de: "Angemeldet als", en: "Signed in as" }),
    pictureHint: t({
      de: "Dein Profilbild änderst du in Pocket ID.",
      en: "Change your profile picture in Pocket ID.",
    }),
    appearance: t({ de: "Darstellung & Sprache", en: "Appearance & language" }),
    systemHint: t({
      de: "System folgt der Einstellung des Geräts.",
      en: "System follows your device's setting.",
    }),
    morePages: t({ de: "Weitere Seiten", en: "More pages" }),
    venues,
    rehearsals,
    calendar: t({ de: "Kalender-Abo", en: "Calendar subscription" }),
    settings,
    users,
    signOut,
    role: enumsContent.content.role,
  },
} satisfies Dictionary;
