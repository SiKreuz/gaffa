import { t } from "intlayer";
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
  },
} satisfies Dictionary;
