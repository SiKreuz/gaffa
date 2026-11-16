import { t } from "intlayer";
import type { Dictionary } from "intlayer";

import commonContent from "#lib/common.content.js";

export default {
  key: "BrandingCard",
  content: {
    title: t({ de: "Erscheinungsbild", en: "Appearance" }),
    description: t({
      de: "Name, Logo und Farbe der Band. Nur Admins.",
      en: "The band's name, logo and color. Admins only.",
    }),
    bandName: t({ de: "Bandname", en: "Band name" }),
    bandNameHint: t({
      de: "Erscheint in der Seitenleiste, beim Login, auf Tagesplan, Setlist und im Kalender-Abo.",
      en: "Shown in the sidebar, at sign-in, on the day sheet, the setlist and in the calendar feed.",
    }),
    color: t({ de: "Farbe", en: "Color" }),
    colorPicker: t({ de: "Farbe wählen", en: "Pick a color" }),
    colorHex: t({ de: "Farbe als Hex", en: "Color as hex" }),
    reset: t({ de: "Standard", en: "Default" }),
    preview: t({ de: "Vorschau", en: "Preview" }),
    previewButton: commonContent.content.save,
    previewBadge: t({ de: "Hinweis", en: "Note" }),
    previewLink: t({ de: "Link →", en: "Link →" }),
    colorHint: t({
      de: "Helligkeit legt die App fest, damit Text immer lesbar bleibt. Sehr helle oder graue Farben werden etwas kräftiger.",
      en: "The app sets the lightness so text always stays readable. Very light or gray colors get a little stronger.",
    }),
  },
} satisfies Dictionary;
