import { insert, t } from "intlayer";
import type { Dictionary } from "intlayer";

export default {
  key: "user",
  content: {
    pocketId: t({ de: "Pocket ID", en: "Pocket ID" }),
    changePicture: t({ de: "Profilbild ändern", en: "Change profile picture" }),
    refreshPicture: t({ de: "Bild aktualisieren", en: "Refresh picture" }),
    refreshPictureHint: t({
      de: "Nach der Änderung in Pocket ID",
      en: "After changing it in Pocket ID",
    }),
    crewLoses: insert(
      t({
        de: "Zu- und Absagen von {{name}} für Gigs ab heute werden gelöscht, Auto- und Schlafplätze auch, außer auf Gigs, die {{name}} mischt. Gespielte Gigs zählen weiter für die Abrechnung.",
        en: "{{name}}'s answers on gigs from today on are deleted, and so are car seats and sleeping spots, except on gigs {{name}} mixes. Played gigs still count in the settlement.",
      }),
    ),
  },
} satisfies Dictionary;
